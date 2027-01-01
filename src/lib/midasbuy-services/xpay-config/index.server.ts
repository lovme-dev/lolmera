import { registerHandler } from "../runtime.server";
import { env } from "../runtime.server";
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

export const sourceHandler = registerHandler(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Resolve requested method: body { method } or ?method=
    let method = 'card';
    const url = new URL(req.url);
    const queryMethod = url.searchParams.get('method');
    if (queryMethod) method = queryMethod;

    if (req.method === 'POST') {
      try {
        const body = await req.json();
        if (body?.method) method = String(body.method);
      } catch (_e) {
        // empty body is fine -> defaults to card
      }
    }

    const isEasypaisa = method.toLowerCase() === 'easypaisa';

    // IMPORTANT: Easypaisa runs on a completely separate XPay account.
    // Never fall back from Easypaisa credentials to the card credentials —
    // the card account is not wallet-enabled and returns card-style declines.
    const publishableKey = isEasypaisa
      ? env('EASYPAISA_XPAY_PUBLISHABLE_KEY')
      : (env('XPAY_PUBLIC_KEY') || env('XPAY_PUBLISHABLE_KEY'));
    const accountId = isEasypaisa
      ? env('EASYPAISA_XPAY_ACCOUNT_ID')
      : env('XPAY_ACCOUNT_ID');
    const hmacSecret = isEasypaisa
      ? env('EASYPAISA_XPAY_API_SIGNATURE_SECRET')
      : env('XPAY_API_SIGNATURE_SECRET');

    if (!publishableKey || !accountId || !hmacSecret) {
      console.error(`Missing XPay configuration for method: ${isEasypaisa ? 'easypaisa' : 'card'}`);
      return new Response(
        JSON.stringify({
          success: false,
          method: isEasypaisa ? 'easypaisa' : 'card',
          error: isEasypaisa
            ? 'Easypaisa payment account is not configured'
            : 'Card payment account is not configured',
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[XPay Config] Returning config for method: ${isEasypaisa ? 'easypaisa' : 'card'}`);

    return new Response(
      JSON.stringify({
        success: true,
        method: isEasypaisa ? 'easypaisa' : 'card',
        publishableKey,
        accountId,
        hmacSecret,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('XPay config error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
