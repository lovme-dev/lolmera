DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename='site_banners') THEN ALTER PUBLICATION supabase_realtime ADD TABLE public.site_banners; END IF; END $$;
CREATE OR REPLACE FUNCTION public.touch_site_banner_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN NEW.updated_at=now(); RETURN NEW; END $$;
CREATE TRIGGER touch_site_banner_updated_at BEFORE UPDATE ON public.site_banners FOR EACH ROW EXECUTE FUNCTION public.touch_site_banner_updated_at();
GRANT EXECUTE ON FUNCTION public.list_admins(), public.list_users_with_admin_status() TO authenticated;
CREATE INDEX IF NOT EXISTS site_banners_page_latest_idx ON public.site_banners(page_name, updated_at DESC, id);
