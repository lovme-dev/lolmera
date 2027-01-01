import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Copy, Loader2, CheckCircle2, AlertTriangle, Clock } from "lucide-react";
import { supabase } from "@/lib/source-cloud";
import { toast } from "@/lib/source-toast";

interface Coin { code: string; name: string; network: string; needsMemo: boolean; enabled: boolean; minUsd: number | null }

interface Props {
  pkrAmount: number;
  displayPrice: string;
  currencyCode: string;
  orderDetails: {
    productName: string; productType: string; productAmount?: string; productCode?: string | null;
    playerId: string; username?: string; packageId?: string | number; customerEmail: string; customerName?: string;
  };
  onComplete?: (orderId: string) => void;
}

const CoinIcon = ({ code, name }: { code: string; name: string }) => {
  const [err, setErr] = useState(false);
  if (err) {
    return (
      <div className="w-8 h-8 rounded-full bg-[#2a3042] flex items-center justify-center text-[9px] font-bold text-white">
        {name.replace(/[^A-Z]/g, "").slice(0, 4) || code.slice(0, 3).toUpperCase()}
      </div>
    );
  }
  return <img src={`https://nowpayments.io/images/coins/${code}.svg`} alt={name} className="w-8 h-8" onError={() => setErr(true)} />;
};

const copy = (v: string, label: string) => {
  navigator.clipboard.writeText(v).then(() => toast({ title: `${label} copied` }));
};

const fmtTime = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const CryptoPayment = ({ pkrAmount, displayPrice, currencyCode, orderDetails, onComplete }: Props) => {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [rates, setRates] = useState<Record<string, number>>({});
  const [methodOn, setMethodOn] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<string>("");
  const [creating, setCreating] = useState(false);
  const [payment, setPayment] = useState<any>(null);
  const [qr, setQr] = useState("");
  const [now, setNow] = useState(Date.now());

  const usdAmount = rates.PKR ? pkrAmount / rates.PKR : 0;
  const toUser = (usd: number) => {
    const r = rates[currencyCode];
    return r ? new Intl.NumberFormat("en-US", { style: "currency", currency: currencyCode }).format(usd * r) : `$${usd.toFixed(2)}`;
  };

  useEffect(() => {
    supabase.functions.invoke("crypto-payment", { body: { action: "coins" } }).then(({ data, error }) => {
      if (error || data?.error) setError(data?.error || "Crypto Payment is temporarily unavailable.");
      else { setCoins(data.coins || []); setRates(data.usdRates || {}); setMethodOn(data.enabled !== false); }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!payment) return;
    QRCode.toDataURL(payment.payAddress, { margin: 1, width: 220 }).then(setQr);
  }, [payment?.payAddress]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const done = payment && ["paid", "paid_partial"].includes(payment.status);
  useEffect(() => {
    if (!payment || done || payment.status === "failed") return;
    const t = setInterval(async () => {
      const { data } = await supabase.functions.invoke("crypto-payment", {
        body: { action: "status", id: payment.id, statusToken: payment.statusToken },
      });
      if (data && !data.error) setPayment((p: any) => ({ ...p, ...data }));
    }, 15000);
    return () => clearInterval(t);
  }, [payment?.id, done, payment?.status]);

  useEffect(() => { if (done) onComplete?.(payment.orderId); }, [done]);

  const selectedCoin = useMemo(() => coins.find((c) => c.code === selected), [coins, selected]);

  const proceed = async () => {
    if (!selectedCoin) return;
    setCreating(true);
    const { data, error } = await supabase.functions.invoke("crypto-payment", {
      body: { action: "create", payCurrency: selectedCoin.code, pkrAmount, userCurrency: currencyCode, ...orderDetails },
    });
    setCreating(false);
    if (error || data?.error) {
      let msg = data?.error;
      try { msg = msg || (await (error as any)?.context?.json())?.error; } catch { /* ignore */ }
      toast({ title: "Payment could not start", description: msg || "Please try again.", variant: "destructive" });
      return;
    }
    setPayment(data);
  };

  if (loading) return <div className="flex justify-center py-6"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>;
  if (error) return <p className="text-sm text-red-400 py-3 text-center">{error}</p>;
  if (!methodOn) return <p className="text-sm text-orange-400 py-3 text-center font-bold">UNDER MAINTENANCE</p>;

  if (payment) {
    const left = payment.expiresAt ? new Date(payment.expiresAt).getTime() - now : 0;
    const partialLeft = payment.partialDeadline ? new Date(payment.partialDeadline).getTime() - now : 0;
    const statusLabel =
      done ? "Payment complete" :
      payment.status === "failed" ? "Payment expired or failed" :
      payment.status === "review" ? "Under review by our team" :
      payment.status === "partially_paid" ? "Partially received" :
      payment.gatewayStatus === "confirming" ? "Confirming…" : "Waiting for payment";

    if (done) {
      return (
        <div className="text-center py-6 space-y-2">
          <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
          <h3 className="text-white font-semibold">Payment complete</h3>
          <p className="text-gray-400 text-sm">Amount: {displayPrice}</p>
          <p className="text-gray-500 text-xs">Order ID: {payment.orderId}</p>
        </div>
      );
    }

    return (
      <div className="space-y-3 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-between text-sm">
          <span className={`font-medium ${payment.status === "failed" ? "text-red-400" : "text-[#F0B90B]"}`}>{statusLabel}</span>
          {payment.status === "pending" && left > 0 && (
            <span className="flex items-center gap-1 text-gray-400"><Clock className="w-4 h-4" />{fmtTime(left)}</span>
          )}
        </div>

        <p className="text-sm text-white">Send only on <b>{payment.network}</b></p>

        {qr && <img src={qr} alt="Deposit address QR" className="mx-auto rounded-lg bg-white p-2 w-44 h-44" />}

        <div className="bg-[#1c2133] rounded-lg p-3 space-y-1">
          <div className="text-[11px] text-gray-500">Exact amount</div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-white font-bold break-all">{payment.payAmount} {payment.payCurrency.toUpperCase()}</span>
            <button onClick={() => copy(String(payment.payAmount), "Amount")} className="p-2 text-gray-300 hover:text-white" aria-label="Copy amount"><Copy className="w-4 h-4" /></button>
          </div>
          <div className="text-[11px] text-gray-500">≈ {displayPrice}</div>
        </div>

        <div className="bg-[#1c2133] rounded-lg p-3 space-y-1">
          <div className="text-[11px] text-gray-500">Address</div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-white text-xs break-all">{payment.payAddress}</span>
            <button onClick={() => copy(payment.payAddress, "Address")} className="p-2 text-gray-300 hover:text-white" aria-label="Copy address"><Copy className="w-4 h-4" /></button>
          </div>
        </div>

        {payment.memo && (
          <div className="bg-[#1c2133] rounded-lg p-3 space-y-1 border border-orange-500/40">
            <div className="text-[11px] text-orange-400">Memo / Tag (required)</div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-white text-sm break-all">{payment.memo}</span>
              <button onClick={() => copy(payment.memo, "Memo")} className="p-2 text-gray-300 hover:text-white" aria-label="Copy memo"><Copy className="w-4 h-4" /></button>
            </div>
          </div>
        )}

        {payment.status === "partially_paid" && (
          <div className="rounded-lg p-3 bg-orange-500/10 text-orange-300 text-xs">
            Received {payment.actuallyPaid} {payment.payCurrency.toUpperCase()}. Please send the remaining{" "}
            <b>{payment.remaining.toFixed(8).replace(/0+$/, "")} {payment.payCurrency.toUpperCase()}</b> to the same address
            {partialLeft > 0 ? ` within ${fmtTime(partialLeft)}` : ""}.
          </div>
        )}

        <div className="flex gap-2 rounded-lg p-3 bg-yellow-500/10 text-yellow-200 text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          The QR contains only the address. Type the exact amount yourself in your wallet app.
        </div>
        <p className="text-[11px] text-gray-500 text-center">Order ID: {payment.orderId} · Status checks every 15 seconds</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="max-h-[300px] overflow-y-auto space-y-1.5 pr-1">
        {coins.map((c) => {
          const tooSmall = c.minUsd != null && usdAmount > 0 && usdAmount < c.minUsd;
          const off = !c.enabled;
          return (
            <button
              key={c.code}
              type="button"
              disabled={off || tooSmall}
              onClick={() => setSelected(c.code)}
              className={`relative w-full flex items-center gap-3 p-2.5 rounded-lg border text-left ${
                selected === c.code ? "border-[#307bf5] bg-[#151a2e]" : "border-[#2a3042] bg-[#1c2133]"
              } ${off || tooSmall ? "opacity-40 cursor-not-allowed" : "hover:bg-[#252a3d]"}`}
            >
              <CoinIcon code={c.code} name={c.name} />
              <div className="flex-1 min-w-0">
                <div className="text-sm text-white">{c.name}</div>
                <div className="text-[11px] text-gray-500">{c.network}{c.needsMemo ? " · memo required" : ""}</div>
              </div>
              <div className="text-[11px] text-gray-400 text-right">
                {off ? <span className="text-orange-400 font-bold">UNDER MAINTENANCE</span>
                  : c.minUsd != null ? <>Min {toUser(c.minUsd)}</> : null}
              </div>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={proceed}
        disabled={!selectedCoin || creating}
        className="w-full h-11 rounded-lg bg-[#307bf5] text-white font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {creating && <Loader2 className="w-4 h-4 animate-spin" />}
        Proceed to Pay {displayPrice}
      </button>
    </div>
  );
};

export default CryptoPayment;
