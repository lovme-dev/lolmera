import { createClient as createActualClient } from '@supabase/supabase-js';
import { supabaseAdmin, supabasePublic } from '@/integrations/supabase/client.server';

export const corsHeaders = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS' };
export function env(name: string) {
  return name === 'SUPABASE_ANON_KEY' ? process.env['SUPABASE_PUBLISHABLE_KEY'] : process.env[name];
}
export function registerHandler(handler: (request: Request) => Response | Promise<Response>) { return handler; }
export function createClient(url: string, key: string, options?: any): ReturnType<typeof createActualClient<any>> {
  const serviceKey = process.env['SUPABASE_SERVICE_ROLE_KEY'];
  if (serviceKey && key === serviceKey) return supabaseAdmin as any;
  if (!options?.global?.headers?.Authorization) return supabasePublic as any;
  return createActualClient<any>(url, key, { ...options, auth: { persistSession: false, autoRefreshToken: false }, global: {
    ...options?.global,
    fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      headers.set('apikey', key);
      if (headers.get('Authorization') === `Bearer ${key}` && key.startsWith('sb_')) headers.delete('Authorization');
      return fetch(input, { ...init, headers });
    },
  } });
}