import { supabase as managedClient } from '@/integrations/supabase/client';
import type { SupabaseClient } from '@supabase/supabase-js';
import { publicMediaPath, publicMediaBuckets } from '@/lib/public-media';

// Source screens include dynamic table names; retain their original untyped query convention.
const client = managedClient as unknown as SupabaseClient<any>;
// Keep source call sites intact while invoking the migrated same-origin handlers.
const functions = {
  async invoke<T = any>(name: string, options?: { body?: any; headers?: Record<string, string>; method?: string }) {
    try {
      const { data: { session } } = await client.auth.getSession();
      const response = await fetch(`/api/public/functions/${encodeURIComponent(name)}`, {
        method: options?.method ?? 'POST',
        headers: { 'Content-Type': 'application/json', ...options?.headers, ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}) },
        ...(options?.body !== undefined ? { body: typeof options.body === 'string' ? options.body : JSON.stringify(options.body) } : {}),
      });
      const text = await response.text();
      const data = text ? JSON.parse(text) as T : null;
      return response.ok ? { data, error: null } : { data: null, error: new Error((data as { error?: string } | null)?.error ?? `Service unavailable (${response.status})`) };
    } catch (error) { return { data: null, error: error instanceof Error ? error : new Error(String(error)) }; }
  },
};
const storage = new Proxy(client.storage, {
  get(target, key) {
    if (key !== 'from') return Reflect.get(target, key, target);
    return (bucket: string) => {
      const api = target.from(bucket);
      return new Proxy(api, {
        get(service, property) {
          if (property === 'getPublicUrl' && publicMediaBuckets.has(bucket)) {
            return (path: string) => ({ data: { publicUrl: publicMediaPath(bucket, path) } });
          }
          const value = Reflect.get(service, property, service);
          return typeof value === 'function' ? value.bind(service) : value;
        },
      });
    };
  },
});
export const supabase = new Proxy(client, {
  get(target, key) { return key === 'functions' ? functions : key === 'storage' ? storage : Reflect.get(target, key, target); },
}) as SupabaseClient<any>;