import { z } from 'zod';
import { createClient, corsHeaders, env } from './runtime.server';

const services = {
  "archive-redeem-codes": () => import("./archive-redeem-codes/index.server"),
  "binance-crypto-deposit": () => import("./binance-crypto-deposit/index.server"),
  "binance-payment": () => import("./binance-payment/index.server"),
  "broadcast-notification": () => import("./broadcast-notification/index.server"),
  "chat-support": () => import("./chat-support/index.server"),
  "cleanup-pending-orders": () => import("./cleanup-pending-orders/index.server"),
  "create-or-get-guest-profile": () => import("./create-or-get-guest-profile/index.server"),
  "crypto-payment": () => import("./crypto-payment/index.server"),
  "get-vapid-public-key": () => import("./get-vapid-public-key/index.server"),
  "gopayfast-ipn": () => import("./gopayfast-ipn/index.server"),
  "gopayfast-payment": () => import("./gopayfast-payment/index.server"),
  "gopayfast": () => import("./gopayfast/index.server"),
  "mark-order-cancelled": () => import("./mark-order-cancelled/index.server"),
  "notify-admin-new-order": () => import("./notify-admin-new-order/index.server"),
  "notify-admin-redeem-code": () => import("./notify-admin-redeem-code/index.server"),
  "paypro-callback": () => import("./paypro-callback/index.server"),
  "paypro-payment": () => import("./paypro-payment/index.server"),
  "redeem-registry": () => import("./redeem-registry/index.server"),
  "send-account-details": () => import("./send-account-details/index.server"),
  "send-auth-email": () => import("./send-auth-email/index.server"),
  "send-contact-email": () => import("./send-contact-email/index.server"),
  "send-inquiry-reply": () => import("./send-inquiry-reply/index.server"),
  "send-order-email": () => import("./send-order-email/index.server"),
  "send-order-status-notification": () => import("./send-order-status-notification/index.server"),
  "send-push-notification": () => import("./send-push-notification/index.server"),
  "send-test-email": () => import("./send-test-email/index.server"),
  "stripe-payment": () => import("./stripe-payment/index.server"),
  "track-order": () => import("./track-order/index.server"),
  "transcribe-voice": () => import("./transcribe-voice/index.server"),
  "translate-message": () => import("./translate-message/index.server"),
  "whatsapp-chats": () => import("./whatsapp-chats/index.server"),
  "whatsapp-send": () => import("./whatsapp-send/index.server"),
  "whatsapp-webhook": () => import("./whatsapp-webhook/index.server"),
  "xpay-config": () => import("./xpay-config/index.server"),
  "xpay-create-payment": () => import("./xpay-create-payment/index.server"),
  "xpay-webhook": () => import("./xpay-webhook/index.server"),
};
const adminOnly = new Set(['archive-redeem-codes','broadcast-notification','cleanup-pending-orders','notify-admin-new-order','notify-admin-redeem-code','send-account-details','send-auth-email','send-inquiry-reply','send-order-email','send-order-status-notification','send-push-notification','send-test-email','whatsapp-chats','whatsapp-send']);
const webhooks = new Set(['gopayfast-ipn','paypro-callback','xpay-webhook','redeem-registry']);
const paymentCreates = new Set(['gopayfast-payment','gopayfast','paypro-payment','stripe-payment','xpay-create-payment']);
const configuredSecrets: Record<string, string[]> = {
 'stripe-payment': ['STRIPE_SECRET_KEY'],
 'gopayfast-payment': ['GOPAYFAST_MERCHANT_ID','GOPAYFAST_MERCHANT_KEY','GOPAYFAST_SECURED_KEY'],
 'gopayfast': ['GOPAYFAST_MERCHANT_ID','GOPAYFAST_MERCHANT_KEY','GOPAYFAST_SECURED_KEY'],
 'paypro-payment': ['PAYPRO_CLIENT_ID','PAYPRO_CLIENT_SECRET','PAYPRO_MERCHANT_ID'],
 'binance-payment': ['BINANCE_API_KEY','BINANCE_SECRET'],
 'binance-crypto-deposit': ['BINANCE_API_KEY','BINANCE_SECRET'],
 'transcribe-voice': ['OPENAI_API_KEY'], 'translate-message': ['GEMINI_API_KEY'],
 'whatsapp-send': ['WHATSAPP_ACCESS_TOKEN','WHATSAPP_BUSINESS_ACCOUNT_ID'],
};
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { ...corsHeaders, 'Cache-Control':'no-store' } });
const bodySchema = z.record(z.unknown());

async function caller(request: Request) {
 const token = request.headers.get('Authorization')?.replace(/^Bearer /i, '') ?? '';
 if (!token) return { user: null, isAdmin: false, client: null };
 const client = createClient(env('SUPABASE_URL')!, env('SUPABASE_PUBLISHABLE_KEY')!, { global: { headers: { Authorization: `Bearer ${token}` } } });
 const { data: { user }, error } = await client.auth.getUser(token);
 if (error || !user) return { user: null, isAdmin: false, client: null };
 const { data: isAdmin } = await client.rpc('has_role', { _user_id: user.id, _role: 'admin' });
 return { user, isAdmin: isAdmin === true, client };
}

export async function dispatchSourceService(name: string, request: Request): Promise<Response> {
 if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });
 if (request.method !== 'GET' && request.method !== 'POST') return json({ error: 'Method not allowed' },405);
 if (!(name in services) && name !== 'whatsapp-control') return json({ error: 'Unknown service' },404);
 if (name === 'whatsapp-control') return json({ error: 'WhatsApp device linking needs a compatible hosted socket service; source modules retained for migration.' },503);
 if (name === 'whatsapp-webhook') return json({ error: 'WhatsApp webhook verification must be configured before activation.' },503);
 if (name === 'create-or-get-guest-profile') return json({ error: 'Please use the verified email sign-up flow to create your account.' },409);
 if (name === 'get-vapid-public-key') return json({ publicKey: env('VAPID_PUBLIC_KEY') ?? null });
 try {
  const auth = await caller(request);
  if (adminOnly.has(name) && !auth.isAdmin) return json({ error: 'Admin access required' }, auth.user ? 403 : 401);
  if (['binance-payment','binance-crypto-deposit','transcribe-voice','translate-message'].includes(name) && !auth.user) return json({ error:'Sign in required' },401);
  let body: Record<string, any> = {};
  if (request.method === 'POST' && !webhooks.has(name)) {
   const size = Number(request.headers.get('Content-Length') ?? 0);
   if (size > 1_000_000) return json({ error:'Request too large' },413);
   if (request.headers.get('Content-Type')?.includes('application/json')) {
    const parsed = bodySchema.safeParse(await request.clone().json());
    if (!parsed.success) return json({ error:'Invalid request' },400);
    body=parsed.data;
   }
  }
  if (name === 'crypto-payment' && body['action'] === 'coins') {
   const { supabasePublic } = await import('@/integrations/supabase/client.server');
   const { data, error } = await supabasePublic.from('crypto_coins').select('code,display_name,network,needs_memo,enabled,sort_order').eq('enabled',true).order('sort_order');
   return error ? json({ error:'Coins unavailable' },503) : json({ coins:data });
  }
  if (name === 'track-order') {
   if (!auth.user || !auth.client) return json({ error:'Sign in to view your orders' },401);
   const query = String(body['query'] ?? '').trim();
   if (!query || query.length > 200) return json({ error:'Invalid order number' },400);
   const column = /^[0-9a-f-]{36}$/i.test(query) ? 'id' : 'transaction_id';
   const { data, error } = await auth.client.from('orders').select('id,transaction_id,status,product_name,product_amount,price,currency_code,created_at,payment_method').eq(column,query).limit(1).maybeSingle();
   return error ? json({ error:'Unable to retrieve order' },503) : json({ success:!!data, order:data });
  }
  if (name === 'send-contact-email') {
   const contact = z.object({name:z.string().trim().min(1).max(100),email:z.string().trim().email().max(255),subject:z.string().trim().min(1).max(200),message:z.string().trim().min(1).max(2000)}).safeParse(body);
   if (!contact.success) return json({ error:'Please complete all message fields' },400);
   const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
   const id=crypto.randomUUID();
   const { error } = await supabaseAdmin.from('customer_inquiries').insert({ id, ...contact.data, user_id: auth.user?.id ?? null });
   if (error) return json({ error:'Message could not be saved' },503);
   if (!body['trap']) {
    const { notifyOwner } = await import('@lovable.dev/email-js');
    await notifyOwner({ subject:'New Midasbuy contact message', text:`Name: ${contact.data.name}\nEmail: ${contact.data.email}\nSubject: ${contact.data.subject}\n\n${contact.data.message}`, replyTo:contact.data.email },{ apiKey:env('LOVABLE_API_KEY'), idempotencyKey:`contact-${id}` });
   }
   return json({ success:true, saved:true, id });
  }
  if (paymentCreates.has(name)) {
   if (!auth.user) return json({ error:'Please sign in before creating a payment' },401);
   body['user_id']=auth.user.id;
   body['userId']=auth.user.id;
   const amount=Number(body['amount']);
   if (!Number.isFinite(amount) || amount <= 0) return json({ error:'Invalid amount' },400);
   const { ucPackages } = await import('@/features/midasbuy/data/ucPackages');
   const pkg=ucPackages.find(p => p.id === body['product_code'] || p.id === body['package_id'] || p.id === body['packageId'] || `${p.baseAmount}+${p.bonusAmount}` === body['product_amount'] || `${p.baseAmount}+${p.bonusAmount}` === body['productAmount']);
   if (!pkg || Math.abs(pkg.price-amount) > 0.01) return json({ error:'Package and price could not be verified' },400);
   request=new Request(request.url,{method:'POST',headers:request.headers,body:JSON.stringify(body)});
  }
  const required=[...(configuredSecrets[name] ?? []), ...(name.startsWith('send-') && name !== 'send-push-notification' ? ['RESEND_API_KEY'] : [])];
  if (name === 'xpay-create-payment' || name === 'xpay-config') {
   const method=String(body['paymentMethodType'] ?? body['method'] ?? 'card').toLowerCase();
   const prefix=method==='easypaisa'||method==='jazzcash' ? 'EASYPAISA_XPAY_' : 'XPAY_';
   required.push(prefix+'ACCOUNT_ID',prefix+'API_SIGNATURE_SECRET',prefix+(name==='xpay-config' ? 'PUBLISHABLE_KEY' : 'SECRET_KEY'));
  }
  if (name === 'crypto-payment' && !request.headers.get('x-nowpayments-sig')) return json({ error:'Crypto checkout activation requires original gateway settings and verified order ownership.' },503);
  if (name === 'chat-support') return json({ error:'Mira AI needs its original provider configuration before activation.' },503);
  if (required.some(key => !env(key))) return json({ error:'This service needs its original account settings before it can be used.' },503);
  const load=services[name as keyof typeof services];
  const module=await load();
  return await module.sourceHandler(request);
 } catch (error: any) {
  console.error('Midasbuy service failed',name,error instanceof Error ? error.message : 'Unknown error');
  return json({ error:'Service unavailable; please try again later.' },503);
 }
}
