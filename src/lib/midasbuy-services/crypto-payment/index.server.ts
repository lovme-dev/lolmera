import { registerHandler } from "../runtime.server";
import { env } from "../runtime.server";
import { createClient } from "../runtime.server";
import { corsHeaders } from "../runtime.server";

const API = "https://api.nowpayments.io/v1";
const MIN_USD_FLOOR = 1;
const MAX_USD = 20000;
const PARTIAL_WINDOW_MS = 60 * 60 * 1000;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

import { supabaseAdmin as admin } from "@/integrations/supabase/client.server";
const apiKey = () => env("NOWPAYMENTS_API_KEY") || "";

const hex = (b: ArrayBuffer | Uint8Array) =>
  Array.from(b instanceof Uint8Array ? b : new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
const sha256 = async (v: string) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v)));

const orderId18 = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const arr = crypto.getRandomValues(new Uint32Array(18));
  return Array.from(arr, (n) => chars[n % 26]).join("");
};

async function gw(path: string, init: RequestInit = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { "x-api-key": apiKey(), "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const text = await res.text();
  let data: any = null;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  if (!res.ok) throw new Error(data?.message || `Gateway error ${res.status}`);
  return data;
}

// USD-based FX rates, cached hourly in the database.
async function usdRates(): Promise<Record<string, number>> {
  const { data } = await admin.from("fx_rates_cache").select("*").eq("base", "USD").maybeSingle();
  if (data && Date.now() - new Date(data.fetched_at).getTime() < 3600_000) return data.rates as any;
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/USD");
    const j = await r.json();
    if (j?.rates?.PKR) {
      await admin.from("fx_rates_cache").upsert({ base: "USD", rates: j.rates, fetched_at: new Date().toISOString() });
      return j.rates;
    }
  } catch (_) { /* fall through */ }
  if (data) return data.rates as any;
  throw new Error("Exchange rates unavailable");
}


async function minUsd(code: string): Promise<number> {
  try {
    const d = await gw(`/min-amount?currency_from=${code}&currency_to=${code}&fiat_equivalent=usd`);
    const usd = Math.max(MIN_USD_FLOOR, Number(d?.fiat_equivalent) || 0);
    return usd;
  } catch {
    return MIN_USD_FLOOR;
  }
}

async function methodEnabled() {
  const { data } = await admin.from("payment_method_settings").select("enabled").eq("method_key", "crypto").maybeSingle();
  return data?.enabled !== false;
}

function sortDeep(v: any): any {
  if (Array.isArray(v)) return v.map(sortDeep);
  if (v && typeof v === "object") {
    return Object.keys(v).sort().reduce((a: any, k) => { a[k] = sortDeep(v[k]); return a; }, {});
  }
  return v;
}

async function verifyIpn(raw: string, sig: string) {
  const secret = env("NOWPAYMENTS_IPN_SECRET");
  if (!secret || !sig) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const mac = hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(JSON.stringify(sortDeep(JSON.parse(raw))))));
  return mac === sig.toLowerCase();
}

async function notifyPaid(order: any) {
  try {
    await admin.functions.invoke("notify-admin-new-order", {
      body: { event_type: "order_cancelled", order_details: {
        order_id: order.id, package_name: order.product_name || "Package", price: order.price || 0,
        player_id: order.player_id || "N/A", currency_code: order.currency_code || "USD" } },
    });
  } catch (e: any) { console.error("notify failed", e); }
  try {
    await admin.functions.invoke("send-order-email", {
      body: { userId: order.user_id, orderId: order.id, emailType: "refund", orderDetails: {
        packageName: order.product_name, productName: order.product_name, productAmount: order.product_amount,
        productType: order.product_type || "pubg_uc",
        ucAmount: parseInt(String(order.product_amount || "0").split("+")[0], 10) || 0,
        price: order.price || 0, currencyCode: order.currency_code || "USD", playerId: order.player_id || "",
        transactionId: order.transaction_id, paymentMethod: "crypto", customerEmail: order.customer_email } },
    });
  } catch (e: any) { console.error("email failed", e); }
}

// Re-fetches the payment from the gateway (never trusts callback data) and settles once.
async function refresh(row: any) {
  const p = await gw(`/payment/${row.gateway_payment_id}`);
  const gs = String(p.payment_status || "waiting");
  const paid = Number(p.actually_paid || 0);
  const patch: any = { gateway_status: gs, actually_paid: paid, updated_at: new Date().toISOString() };

  if (String(p.order_id) !== row.public_order_id || String(p.pay_currency).toLowerCase() !== row.pay_currency) {
    if (row.status === "pending" || row.status === "partially_paid") {
      await admin.from("crypto_payments").update({ ...patch, status: "review", notes: "Order ID or coin mismatch" }).eq("id", row.id);
    }
    return { ...row, ...patch, status: "review" };
  }
  if (!["pending", "partially_paid"].includes(row.status)) {
    await admin.from("crypto_payments").update(patch).eq("id", row.id);
    return { ...row, ...patch };
  }

  let next = row.status;
  if (["finished", "confirmed", "sending"].includes(gs)) next = "paid";
  else if (gs === "partially_paid") {
    const deadline = row.partial_deadline ? new Date(row.partial_deadline).getTime() : Date.now() + PARTIAL_WINDOW_MS;
    patch.partial_deadline = new Date(deadline).toISOString();
    next = Date.now() > deadline ? "paid_partial" : "partially_paid";
  } else if (["failed", "expired", "refunded"].includes(gs)) next = "failed";
  else if (gs === "confirming") next = "pending";

  if (next === "paid" || next === "paid_partial" || next === "failed") {
    patch.status = next;
    patch.settled_at = new Date().toISOString();
    if (next === "paid_partial") patch.notes = `Partial payment: received ${paid} of ${row.pay_amount} ${row.pay_currency}`;
    // Idempotency: only the request that flips the row out of pending settles the order.
    const { data: flipped } = await admin.from("crypto_payments").update(patch)
      .eq("id", row.id).in("status", ["pending", "partially_paid"]).select().maybeSingle();
    if (flipped) {
      const orderStatus = next === "failed" ? "failed" : "cancelled"; // site flow: charged -> cancelled -> refund_review
      const receivedUsd = next === "paid_partial" && row.pay_amount > 0 ? (paid / row.pay_amount) * row.usd_amount : null;
      const { data: order } = await admin.from("orders").update({
        status: orderStatus, updated_at: new Date().toISOString(),
        ...(receivedUsd != null ? { refund_reason: `Crypto partial: ~${receivedUsd.toFixed(2)} USD received` } : {}),
      }).eq("id", row.order_id).eq("status", "pending").select().maybeSingle();
      if (order && orderStatus === "cancelled") await notifyPaid(order);
    }
    return { ...row, ...patch };
  }
  patch.status = next;
  await admin.from("crypto_payments").update(patch).eq("id", row.id);
  return { ...row, ...patch };
}

const publicView = (r: any) => ({
  id: r.id, orderId: r.public_order_id, payCurrency: r.pay_currency, payAmount: Number(r.pay_amount),
  payAddress: r.pay_address, memo: r.payin_extra_id, expiresAt: r.expires_at, status: r.status,
  gatewayStatus: r.gateway_status, actuallyPaid: Number(r.actually_paid || 0),
  remaining: Math.max(0, Number(r.pay_amount) - Number(r.actually_paid || 0)),
  partialDeadline: r.partial_deadline, userAmount: Number(r.user_amount), userCurrency: r.user_currency,
});

export const sourceHandler = registerHandler(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const raw = await req.text();
  const ipnSig = req.headers.get("x-nowpayments-sig");
  try {
    // ---- Gateway callback: only a trigger to re-check ----
    if (ipnSig) {
      if (!(await verifyIpn(raw, ipnSig))) return json({ error: "Invalid signature" }, 401);
      const id = String(JSON.parse(raw)?.payment_id || "");
      const { data: row } = await admin.from("crypto_payments").select("*").eq("gateway_payment_id", id).maybeSingle();
      if (row) await refresh(row);
      return json({ ok: true });
    }

    let body: any = {};
    try { body = JSON.parse(raw || "{}"); } catch { return json({ error: "Invalid JSON" }, 400); }
    const action = String(body.action || "");

    if (!apiKey()) return json({ error: "Crypto payments are not configured yet." }, 503);

    if (action === "coins") {
      const { data: coins } = await admin.from("crypto_coins").select("*").order("sort_order");
      const rates = await usdRates();
      const out = await Promise.all((coins || []).map(async (c: any) => ({
        code: c.code, name: c.display_name, network: c.network, needsMemo: c.needs_memo, enabled: c.enabled,
        minUsd: c.enabled ? await minUsd(c.code) : null,
      })));
      return json({ enabled: await methodEnabled(), coins: out, usdRates: rates });
    }

    if (action === "create") {
      if (!(await methodEnabled())) return json({ error: "Crypto Payment is under maintenance." }, 403);
      const code = String(body.payCurrency || "").toLowerCase();
      const pkr = Number(body.pkrAmount);
      const userCurrency = String(body.userCurrency || "USD").toUpperCase().slice(0, 3);
      const email = String(body.customerEmail || "").trim();
      const playerId = String(body.playerId || "").trim();
      if (!/^[a-z0-9]{2,20}$/.test(code) || !(pkr > 0) || pkr > 10_000_000 || !email.includes("@") || !playerId) {
        return json({ error: "Missing or invalid details." }, 400);
      }
      // Smallest package (3420 PKR) is below the gateway minimum — not offered for crypto.
      if (pkr <= 3420) return json({ error: "Crypto Payment is not available for this package. Please choose a larger package or another payment method." }, 400);
      const { data: coin } = await admin.from("crypto_coins").select("*").eq("code", code).maybeSingle();
      if (!coin || !coin.enabled) return json({ error: "This coin is under maintenance." }, 403);

      const rates = await usdRates();
      const usd = Math.round((pkr / Number(rates.PKR)) * 100) / 100;
      const userRate = Number(rates[userCurrency]) || 1;
      const userAmount = Math.round(usd * (rates[userCurrency] ? userRate : 1) * 100) / 100;
      const min = await minUsd(code);
      if (usd < min) return json({ error: `Minimum for this coin is $${min.toFixed(2)}.` }, 400);
      if (usd > MAX_USD) return json({ error: `Maximum is $${MAX_USD}.` }, 400);

      let userId: string | null = null;
      const auth = req.headers.get("Authorization");
      if (auth?.startsWith("Bearer ")) {
        const { data } = await admin.auth.getUser(auth.slice(7));
        userId = data?.user?.id ?? null;
      }

      const publicId = orderId18();
      const fnUrl = "https://project--871728ee-6845-4fcd-a59c-01c5229e1134.lovable.app/api/public/functions/crypto-payment";
      const p = await gw("/payment", { method: "POST", body: JSON.stringify({
        price_amount: usd, price_currency: "usd", pay_currency: code, order_id: publicId,
        order_description: String(body.productName || "PUBG Mobile UC").slice(0, 100),
        ipn_callback_url: fnUrl, is_fixed_rate: true,
      }) });

      const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const { data: order, error: oe } = await admin.from("orders").insert({
        user_id: userId || "00000000-0000-0000-0000-000000000000",
        transaction_id: publicId, payment_method: "crypto", status: "pending",
        price: rates[userCurrency] ? userAmount : usd, currency_code: rates[userCurrency] ? userCurrency : "USD",
        pkr_amount: pkr, exchange_rate: Number(rates.PKR),
        product_name: String(body.productName || "").slice(0, 200), product_type: String(body.productType || "pubg_uc"),
        product_amount: body.productAmount ? String(body.productAmount) : null, product_code: body.productCode ?? null,
        player_id: playerId, username: body.username ? String(body.username) : null,
        package_id: uuidRe.test(String(body.packageId)) ? body.packageId : null,
        customer_email: email, customer_name: body.customerName ? String(body.customerName) : null,
        gateway_payment_id: String(p.payment_id),
      } as any).select("id").single();
      if (oe) throw oe;

      const token = hex(crypto.getRandomValues(new Uint8Array(24)));
      const { data: row, error: re } = await admin.from("crypto_payments").insert({
        order_id: order.id, public_order_id: publicId, gateway_payment_id: String(p.payment_id),
        pay_currency: code, pay_amount: Number(p.pay_amount), pay_address: String(p.pay_address),
        payin_extra_id: p.payin_extra_id || null, usd_amount: usd,
        user_amount: rates[userCurrency] ? userAmount : usd, user_currency: rates[userCurrency] ? userCurrency : "USD",
        gateway_status: String(p.payment_status || "waiting"), status_token_hash: await sha256(token),
        expires_at: p.expiration_estimate_date || new Date(Date.now() + 20 * 60_000).toISOString(),
      }).select().single();
      if (re) throw re;
      return json({ ...publicView(row), statusToken: token, network: coin.network, coinName: coin.display_name });
    }

    if (action === "status") {
      const { data: row } = await admin.from("crypto_payments").select("*").eq("id", String(body.id || "")).maybeSingle();
      if (!row || row.status_token_hash !== (await sha256(String(body.statusToken || "")))) return json({ error: "Not found" }, 404);
      return json(publicView(await refresh(row)));
    }

    if (action === "sweep") {
      const { data: rows } = await admin.from("crypto_payments").select("*")
        .in("status", ["pending", "partially_paid"]).gt("created_at", new Date(Date.now() - 3 * 86400_000).toISOString()).limit(50);
      for (const r of rows || []) { try { await refresh(r); } catch (e: any) { console.error("sweep", r.id, e); } }
      return json({ checked: rows?.length || 0 });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (e: any) {
    console.error("crypto-payment error", e);
    return json({ error: (e as Error).message || "Server error" }, 500);
  }
});
