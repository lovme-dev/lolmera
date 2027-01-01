import { registerHandler } from "../runtime.server";
import { env } from "../runtime.server";
import { createClient } from "../runtime.server";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-site-key, x-site-id',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

export const sourceHandler = registerHandler(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const registryKey = env('REDEEM_REGISTRY_SHARED_SECRET');
  if (!registryKey) {
    console.error('REDEEM_REGISTRY_SHARED_SECRET is not configured');
    return json({ error: 'registry_not_configured' }, 500);
  }

  const providedKey = req.headers.get('x-site-key') ?? '';
  if (providedKey !== registryKey) {
    return json({ error: 'unauthorized' }, 401);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  const action = String(body.action ?? '').toLowerCase();
  const code = typeof body.redeem_code === 'string' ? body.redeem_code.trim() : '';
  const site =
    (typeof body.site === 'string' && body.site.trim()) ||
    req.headers.get('x-site-id') ||
    'unknown';

  if (!['check', 'submit', 'update_status'].includes(action)) {
    return json({ error: 'invalid_action', allowed: ['check', 'submit', 'update_status'] }, 400);
  }
  if (!code || code.length > 64) {
    return json({ error: 'invalid_redeem_code' }, 400);
  }

  const supabase = createClient(
    env('SUPABASE_URL')!,
    env('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  try {
    if (action === 'check') {
      const { data, error } = await supabase.rpc('registry_check_redeem_code', {
        p_redeem_code: code,
      });
      if (error) throw error;
      return json({ ok: true, ...(data as Record<string, unknown>) });
    }

    if (action === 'update_status') {
      const allowed = ['pending', 'approved', 'already_used', 'invalid', 'rejected'];
      const status = String(body.status ?? '').toLowerCase().trim();
      if (!allowed.includes(status)) {
        return json({ error: 'invalid_status', allowed }, 400);
      }
      const notes = typeof body.notes === 'string' ? body.notes.slice(0, 500) : null;
      const { data, error } = await supabase.rpc('registry_update_redeem_status', {
        p_redeem_code: code,
        p_status: status,
        p_source_site: site,
        p_notes: notes,
      });
      if (error) throw error;
      return json({ ok: true, ...(data as Record<string, unknown>) });
    }

    // submit
    const username = typeof body.username === 'string' ? body.username.slice(0, 200) : 'Guest';
    const playerId =
      typeof body.player_id === 'string' && body.player_id.trim()
        ? body.player_id.slice(0, 200)
        : `Coupon: ${username}`;

    // Codes that do not match the valid coupon shape are stored as invalid, no admin ping.
    const isAlphanumeric = /^[a-zA-Z0-9]+$/.test(code);
    const isValidLength = isAlphanumeric && code.length >= 18 && code.length <= 24;
    const status = isValidLength ? 'pending' : 'invalid';

    const { data, error } = await supabase.rpc('registry_submit_redeem_code', {
      p_player_id: playerId,
      p_redeem_code: code,
      p_username: username,
      p_source_site: site,
      p_status: status,
    });
    if (error) throw error;

    const result = data as {
      success: boolean;
      duplicate: boolean;
      status: string;
      source_site?: string | null;
    };

    // Notify admins only for brand new pending codes that originated on this site.
    const notifyAdmins =
      !!result?.success &&
      !result?.duplicate &&
      status === 'pending' &&
      (!result?.source_site || result.source_site === site);

    // This registry lives on midasbuy.com.pk, so our own admin push must ONLY fire
    // for codes submitted from this very site. Other sites get notify_admins in the
    // response and must send their own push from their own backend.
    const OWN_SITE = 'midasbuy.com.pk';
    const isOwnSite = site === OWN_SITE;

    if (notifyAdmins && isOwnSite) {
      supabase.functions
        .invoke('notify-admin-redeem-code', {
          body: { redeem_code: code, player_id: playerId, username },
        })
        .catch((e) => console.error('admin notify failed', e));
    }

    return json({ ok: true, ...result, valid_format: isValidLength, notify_admins: notifyAdmins });
  } catch (e: any) {
    console.error('redeem-registry error', e);
    return json({ error: 'server_error' }, 500);
  }
});
