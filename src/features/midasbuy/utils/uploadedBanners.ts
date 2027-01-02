export interface UploadedBanner {
  id: string;
  banner_key: string;
  image_url: string | null;
  is_active: boolean | null;
  updated_at: string;
  [key: string]: any;
}

export function selectUploadedBanners(rows: UploadedBanner[]) {
  const active = rows.filter(row => row.is_active && row.image_url).sort((a, b) =>
    b.updated_at.localeCompare(a.updated_at) || b.id.localeCompare(a.id));
  return {
    mobile: active.find(row => row.banner_key === 'pubg_uc_mobile') ?? null,
    desktop: active.find(row => row.banner_key === 'pubg_uc_desktop') ?? null,
    characters: active.find(row => row.banner_key === 'pubg_uc_characters') ?? null,
  };
}