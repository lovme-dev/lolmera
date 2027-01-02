// Only website imagery belongs here; never include documents or account credentials.
export const publicMediaBuckets = new Set(['site-assets', 'assets', 'pubg-accounts']);
export function publicMediaPath(bucket: string, path: string): string {
  return `/api/public/media/${encodeURIComponent(bucket)}/${path.split('/').map(encodeURIComponent).join('/')}`;
}
export function isPublicMediaPath(bucket: string, path: string): boolean {
  return publicMediaBuckets.has(bucket) && path.length > 0 && path.length <= 1024 &&
    !path.split('/').some(part => part === '..' || part === '.' || !part) &&
    !/[\\\x00-\x1f]/.test(path) && /\.(png|jpe?g|webp|gif|avif|svg|ico)$/i.test(path);
}