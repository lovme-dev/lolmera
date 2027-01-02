import { describe, expect, it } from 'vitest';
import { selectUploadedBanners } from '@/features/midasbuy/utils/uploadedBanners';
import { isPublicMediaPath, publicMediaPath } from '@/lib/public-media';

describe('Admin-uploaded storefront media', () => {
  const row = (id: string, updated_at: string, is_active = true) => ({ id, updated_at, is_active, banner_key: 'pubg_uc_mobile', image_url: `/uploads/${id}.png` });
  it('shows no bundled banner or character image without active uploads', () => {
    expect(selectUploadedBanners([])).toEqual({ mobile: null, desktop: null, characters: null });
  });
  it('chooses the latest active upload instead of the old banner', () => {
    expect(selectUploadedBanners([row('old', '2026-01-01'), row('latest', '2027-01-02'), row('disabled', '2027-01-03', false)]).mobile?.id).toBe('latest');
  });
  it('clears deleted or deactivated images', () => {
    expect(selectUploadedBanners([row('disabled', '2027-01-03', false)]).mobile).toBeNull();
  });
  it('exposes only website image paths, not private documents or other buckets', () => {
    expect(isPublicMediaPath('site-assets', 'pubg-banners/new.png')).toBe(true);
    expect(isPublicMediaPath('private-documents', 'new.png')).toBe(false);
    expect(isPublicMediaPath('site-assets', '../secret.png')).toBe(false);
    expect(isPublicMediaPath('site-assets', 'secret.pdf')).toBe(false);
    expect(publicMediaPath('site-assets', 'shop-products/new image.png')).toBe('/api/public/media/site-assets/shop-products/new%20image.png');
  });
});