import { isPublicMediaPath } from './public-media';

export async function servePublicMedia(bucket: string, path: string) {
  if (!isPublicMediaPath(bucket, path)) return new Response('Not found', { status: 404 });
  // Anonymous RLS, not the admin client: only explicitly visitor-readable imagery can be signed.
  const { supabasePublic } = await import('@/integrations/supabase/client.server');
  const { data, error } = await supabasePublic.storage.from(bucket).createSignedUrl(path, 600);
  if (error || !data?.signedUrl) return new Response('Not found', { status: 404 });
  return new Response(null, { status: 302, headers: { Location: data.signedUrl, 'Cache-Control': 'public, max-age=60', 'X-Content-Type-Options': 'nosniff' } });
}