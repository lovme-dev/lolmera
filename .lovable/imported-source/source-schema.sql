CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  PRIMARY KEY (id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
EXCEPTION WHEN duplicate_object THEN null; END $$;
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE OR REPLACE FUNCTION public.assign_default_role(p_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email TEXT;
  v_confirmed TIMESTAMPTZ;
BEGIN
  SELECT email, email_confirmed_at INTO v_email, v_confirmed
  FROM auth.users WHERE id = p_user_id;

  IF v_email IS NULL THEN RETURN; END IF;

  IF lower(v_email) IN ('ayubkhanzsa@gmail.com') AND v_confirmed IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (p_user_id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  INSERT INTO public.user_roles (user_id, role) VALUES (p_user_id, 'user')
  ON CONFLICT (user_id, role) DO NOTHING;
END;
$$;
CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assign_default_role(NEW.id);
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS on_auth_user_created_assign_role ON auth.users;
CREATE TRIGGER on_auth_user_created_assign_role
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_role();
DROP TRIGGER IF EXISTS on_auth_user_confirmed_assign_role ON auth.users;
CREATE TRIGGER on_auth_user_confirmed_assign_role
  AFTER UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW
  WHEN (OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL)
  EXECUTE FUNCTION public.handle_new_user_role();
CREATE OR REPLACE FUNCTION public.check_auth_rate_limit(p_email TEXT)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT false $$;
CREATE OR REPLACE FUNCTION public.increment_auth_attempts(p_email TEXT)
RETURNS VOID LANGUAGE SQL SECURITY DEFINER SET search_path = public AS $$ SELECT NULL::void $$;
CREATE OR REPLACE FUNCTION public.reset_auth_attempts(p_user_id UUID)
RETURNS VOID LANGUAGE SQL SECURITY DEFINER SET search_path = public AS $$ SELECT NULL::void $$;
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role FROM auth.users
WHERE lower(email) = 'ayubkhanzsa@gmail.com' AND email_confirmed_at IS NOT NULL
ON CONFLICT (user_id, role) DO NOTHING;
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'user'::public.app_role FROM auth.users
ON CONFLICT (user_id, role) DO NOTHING;
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS user_id UUID,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS blocked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS total_orders INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_spent NUMERIC DEFAULT 0;
UPDATE public.profiles SET user_id = id WHERE user_id IS NULL;
ALTER TABLE public.profiles ALTER COLUMN user_id SET DEFAULT auth.uid();
CREATE UNIQUE INDEX IF NOT EXISTS profiles_user_id_key ON public.profiles(user_id);
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id OR auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id OR auth.uid() = user_id OR public.has_role(auth.uid(), 'admin')) WITH CHECK (auth.uid() = id OR auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id OR auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.uc_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  amount INTEGER,
  uc_amount INTEGER NOT NULL DEFAULT 0,
  price NUMERIC NOT NULL DEFAULT 0,
  discount_percentage INTEGER DEFAULT 0,
  popular BOOLEAN DEFAULT false,
  currency_code TEXT DEFAULT 'PKR',
  product_type TEXT,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT ON public.uc_packages TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.uc_packages TO authenticated;
GRANT ALL ON public.uc_packages TO service_role;
ALTER TABLE public.uc_packages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "UC packages viewable by all" ON public.uc_packages;
DROP POLICY IF EXISTS "UC packages manageable by admins" ON public.uc_packages;
CREATE POLICY "UC packages viewable by all" ON public.uc_packages FOR SELECT TO public USING (true);
CREATE POLICY "UC packages manageable by admins" ON public.uc_packages FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  package_id UUID,
  player_id TEXT,
  username TEXT,
  status TEXT DEFAULT 'pending',
  price NUMERIC,
  payment_method TEXT,
  payment_screenshot_url TEXT,
  transaction_id TEXT,
  email_sent_at TIMESTAMPTZ,
  currency_code TEXT DEFAULT 'PKR',
  product_type TEXT,
  product_name TEXT,
  product_code TEXT,
  product_amount TEXT,
  pkr_amount NUMERIC,
  exchange_rate NUMERIC,
  refund_reason TEXT,
  refund_status TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view own orders and admins all orders" ON public.orders;
DROP POLICY IF EXISTS "Users can create orders" ON public.orders;
DROP POLICY IF EXISTS "Users can update own orders and admins all orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can delete orders" ON public.orders;
CREATE POLICY "Users can view own orders and admins all orders" ON public.orders FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can create orders" ON public.orders FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can update own orders and admins all orders" ON public.orders FOR UPDATE TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin')) WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete orders" ON public.orders FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.orders_archive (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  original_id UUID NOT NULL,
  user_id UUID NOT NULL,
  package_id UUID,
  price NUMERIC,
  status TEXT,
  payment_method TEXT,
  transaction_id TEXT,
  player_id TEXT,
  username TEXT,
  currency_code TEXT,
  email_sent_at TIMESTAMPTZ,
  product_type TEXT,
  product_name TEXT,
  product_code TEXT,
  product_amount TEXT,
  pkr_amount NUMERIC,
  exchange_rate NUMERIC,
  payment_screenshot_url TEXT,
  original_created_at TIMESTAMPTZ,
  original_updated_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  archived_reason TEXT
);
GRANT SELECT, INSERT, DELETE ON public.orders_archive TO authenticated;
GRANT ALL ON public.orders_archive TO service_role;
ALTER TABLE public.orders_archive ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can manage archived orders" ON public.orders_archive;
CREATE POLICY "Admins can manage archived orders" ON public.orders_archive FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.chat_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chat_history TO authenticated;
GRANT ALL ON public.chat_history TO service_role;
ALTER TABLE public.chat_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage own chat history" ON public.chat_history;
CREATE POLICY "Users can manage own chat history" ON public.chat_history FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TABLE IF NOT EXISTS public.customer_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  user_id UUID,
  is_read BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_inquiries TO authenticated;
GRANT INSERT ON public.customer_inquiries TO anon;
GRANT ALL ON public.customer_inquiries TO service_role;
ALTER TABLE public.customer_inquiries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can submit inquiries" ON public.customer_inquiries;
DROP POLICY IF EXISTS "Users can view own inquiries and admins all inquiries" ON public.customer_inquiries;
DROP POLICY IF EXISTS "Admins can update inquiries" ON public.customer_inquiries;
DROP POLICY IF EXISTS "Admins can delete inquiries" ON public.customer_inquiries;
CREATE POLICY "Users can submit inquiries" ON public.customer_inquiries FOR INSERT TO public WITH CHECK (user_id IS NULL OR auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can view own inquiries and admins all inquiries" ON public.customer_inquiries FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update inquiries" ON public.customer_inquiries FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete inquiries" ON public.customer_inquiries FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.customer_inquiries_archive (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  original_id UUID NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'pending',
  user_id UUID,
  original_created_at TIMESTAMPTZ,
  original_updated_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ DEFAULT now(),
  archived_by UUID
);
GRANT SELECT, INSERT, DELETE ON public.customer_inquiries_archive TO authenticated;
GRANT ALL ON public.customer_inquiries_archive TO service_role;
ALTER TABLE public.customer_inquiries_archive ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can manage archived inquiries" ON public.customer_inquiries_archive;
CREATE POLICY "Admins can manage archived inquiries" ON public.customer_inquiries_archive FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.admin_notification_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  order_id TEXT,
  package_name TEXT,
  price NUMERIC,
  player_id TEXT,
  sent_to_count INTEGER DEFAULT 0,
  total_admins INTEGER DEFAULT 0,
  currency_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.admin_notification_history TO authenticated;
GRANT ALL ON public.admin_notification_history TO service_role;
ALTER TABLE public.admin_notification_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can view admin notification history" ON public.admin_notification_history;
DROP POLICY IF EXISTS "Admin notification history can be inserted" ON public.admin_notification_history;
CREATE POLICY "Admins can view admin notification history" ON public.admin_notification_history FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin notification history can be inserted" ON public.admin_notification_history FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT,
  message TEXT,
  type TEXT DEFAULT 'info',
  data JSONB DEFAULT '{}'::jsonb,
  read BOOLEAN DEFAULT false,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can manage notifications" ON public.notifications;
CREATE POLICY "Admins can manage notifications" ON public.notifications FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.user_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  notification_id UUID,
  title TEXT,
  body TEXT,
  message TEXT,
  type TEXT DEFAULT 'info',
  data JSONB DEFAULT '{}'::jsonb,
  read BOOLEAN DEFAULT false,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_notifications TO authenticated;
GRANT ALL ON public.user_notifications TO service_role;
ALTER TABLE public.user_notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage own notifications" ON public.user_notifications;
CREATE POLICY "Users can manage own notifications" ON public.user_notifications FOR ALL TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin')) WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  endpoint TEXT NOT NULL,
  p256dh TEXT,
  auth TEXT,
  user_agent TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, endpoint)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.push_subscriptions TO authenticated;
GRANT ALL ON public.push_subscriptions TO service_role;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage own push subscriptions" ON public.push_subscriptions;
CREATE POLICY "Users can manage own push subscriptions" ON public.push_subscriptions FOR ALL TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin')) WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address TEXT,
  date DATE DEFAULT CURRENT_DATE,
  visitors INTEGER DEFAULT 0,
  page_views INTEGER DEFAULT 0,
  session_id TEXT,
  user_id UUID,
  path TEXT,
  user_agent TEXT,
  visit_time TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.analytics TO anon, authenticated;
GRANT ALL ON public.analytics TO service_role;
ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Analytics insertable by all and viewable by admins" ON public.analytics;
CREATE POLICY "Analytics insertable by all and viewable by admins" ON public.analytics FOR ALL TO public USING (true) WITH CHECK (true);
CREATE TABLE IF NOT EXISTS public.page_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path TEXT NOT NULL,
  user_agent TEXT,
  ip_address TEXT,
  session_id TEXT,
  user_id UUID,
  referrer TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT, INSERT ON public.page_views TO anon, authenticated;
GRANT ALL ON public.page_views TO service_role;
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Page views insertable by all" ON public.page_views;
CREATE POLICY "Page views insertable by all" ON public.page_views FOR INSERT TO public WITH CHECK (true);
DROP POLICY IF EXISTS "Admins can view page views" ON public.page_views;
CREATE POLICY "Admins can view page views" ON public.page_views FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.live_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  user_id UUID,
  path TEXT,
  user_agent TEXT,
  ip_address TEXT,
  is_active BOOLEAN DEFAULT true,
  last_seen TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.live_users TO anon, authenticated;
GRANT ALL ON public.live_users TO service_role;
ALTER TABLE public.live_users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Live users accessible" ON public.live_users;
CREATE POLICY "Live users accessible" ON public.live_users FOR ALL TO public USING (true) WITH CHECK (true);
CREATE TABLE IF NOT EXISTS public.site_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_name TEXT NOT NULL,
  banner_key TEXT,
  title TEXT,
  subtitle TEXT,
  image_url TEXT,
  desktop_image_url TEXT,
  mobile_image_url TEXT,
  link_url TEXT,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT ON public.site_banners TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_banners TO authenticated;
GRANT ALL ON public.site_banners TO service_role;
ALTER TABLE public.site_banners ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Site banners viewable by all" ON public.site_banners;
DROP POLICY IF EXISTS "Site banners manageable by admins" ON public.site_banners;
CREATE POLICY "Site banners viewable by all" ON public.site_banners FOR SELECT TO public USING (true);
CREATE POLICY "Site banners manageable by admins" ON public.site_banners FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.site_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_key TEXT UNIQUE,
  name TEXT,
  file_name TEXT,
  file_url TEXT,
  url TEXT,
  type TEXT,
  mime_type TEXT,
  size INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT ON public.site_assets TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_assets TO authenticated;
GRANT ALL ON public.site_assets TO service_role;
ALTER TABLE public.site_assets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Site assets viewable by all" ON public.site_assets;
DROP POLICY IF EXISTS "Site assets manageable by admins" ON public.site_assets;
CREATE POLICY "Site assets viewable by all" ON public.site_assets FOR SELECT TO public USING (true);
CREATE POLICY "Site assets manageable by admins" ON public.site_assets FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.content_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_name TEXT NOT NULL,
  block_key TEXT NOT NULL,
  title TEXT,
  content TEXT,
  image_url TEXT,
  data JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(page_name, block_key)
);
GRANT SELECT ON public.content_blocks TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.content_blocks TO authenticated;
GRANT ALL ON public.content_blocks TO service_role;
ALTER TABLE public.content_blocks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Content blocks viewable by all" ON public.content_blocks;
DROP POLICY IF EXISTS "Content blocks manageable by admins" ON public.content_blocks;
CREATE POLICY "Content blocks viewable by all" ON public.content_blocks FOR SELECT TO public USING (true);
CREATE POLICY "Content blocks manageable by admins" ON public.content_blocks FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.pubg_uc_page_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_name TEXT NOT NULL,
  content_key TEXT NOT NULL,
  title TEXT,
  subtitle TEXT,
  image_url TEXT,
  desktop_banner_url TEXT,
  mobile_banner_url TEXT,
  characters_image_url TEXT,
  data JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(page_name, content_key)
);
GRANT SELECT ON public.pubg_uc_page_content TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.pubg_uc_page_content TO authenticated;
GRANT ALL ON public.pubg_uc_page_content TO service_role;
ALTER TABLE public.pubg_uc_page_content ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "PUBG UC page content viewable by all" ON public.pubg_uc_page_content;
DROP POLICY IF EXISTS "PUBG UC page content manageable by admins" ON public.pubg_uc_page_content;
CREATE POLICY "PUBG UC page content viewable by all" ON public.pubg_uc_page_content FOR SELECT TO public USING (true);
CREATE POLICY "PUBG UC page content manageable by admins" ON public.pubg_uc_page_content FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.blogs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT,
  author TEXT,
  published BOOLEAN DEFAULT false,
  tags TEXT[] DEFAULT '{}',
  meta_title TEXT,
  meta_description TEXT,
  featured_image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT ON public.blogs TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.blogs TO authenticated;
GRANT ALL ON public.blogs TO service_role;
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Published blogs viewable by all" ON public.blogs;
DROP POLICY IF EXISTS "Blogs manageable by admins" ON public.blogs;
CREATE POLICY "Published blogs viewable by all" ON public.blogs FOR SELECT TO public USING (published = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Blogs manageable by admins" ON public.blogs FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.page_meta (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id TEXT UNIQUE,
  page_name TEXT,
  title TEXT,
  path TEXT,
  description TEXT,
  keywords TEXT,
  canonical_url TEXT,
  og_image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT ON public.page_meta TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.page_meta TO authenticated;
GRANT ALL ON public.page_meta TO service_role;
ALTER TABLE public.page_meta ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Page meta viewable by all" ON public.page_meta;
DROP POLICY IF EXISTS "Page meta manageable by admins" ON public.page_meta;
CREATE POLICY "Page meta viewable by all" ON public.page_meta FOR SELECT TO public USING (true);
CREATE POLICY "Page meta manageable by admins" ON public.page_meta FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.pubg_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL DEFAULT 0,
  video_url TEXT,
  thumbnail_url TEXT,
  video_duration INTEGER,
  status TEXT DEFAULT 'available',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT ON public.pubg_accounts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.pubg_accounts TO authenticated;
GRANT ALL ON public.pubg_accounts TO service_role;
ALTER TABLE public.pubg_accounts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "PUBG accounts viewable by all" ON public.pubg_accounts;
DROP POLICY IF EXISTS "PUBG accounts manageable by admins" ON public.pubg_accounts;
CREATE POLICY "PUBG accounts viewable by all" ON public.pubg_accounts FOR SELECT TO public USING (true);
CREATE POLICY "PUBG accounts manageable by admins" ON public.pubg_accounts FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.pubg_account_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID,
  email TEXT NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pubg_account_credentials TO authenticated;
GRANT ALL ON public.pubg_account_credentials TO service_role;
ALTER TABLE public.pubg_account_credentials ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "PUBG credentials manageable by admins" ON public.pubg_account_credentials;
CREATE POLICY "PUBG credentials manageable by admins" ON public.pubg_account_credentials FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.payment_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  method_key TEXT NOT NULL,
  name TEXT,
  account_title TEXT,
  account_number TEXT,
  instructions TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT ON public.payment_credentials TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.payment_credentials TO authenticated;
GRANT ALL ON public.payment_credentials TO service_role;
ALTER TABLE public.payment_credentials ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Payment credentials viewable by all" ON public.payment_credentials;
DROP POLICY IF EXISTS "Payment credentials manageable by admins" ON public.payment_credentials;
CREATE POLICY "Payment credentials viewable by all" ON public.payment_credentials FOR SELECT TO public USING (is_active = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Payment credentials manageable by admins" ON public.payment_credentials FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.saved_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  card_holder TEXT,
  last_four TEXT,
  card_brand TEXT,
  expiry_month TEXT,
  expiry_year TEXT,
  token TEXT,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_cards TO authenticated;
GRANT ALL ON public.saved_cards TO service_role;
ALTER TABLE public.saved_cards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage own saved cards" ON public.saved_cards;
CREATE POLICY "Users can manage own saved cards" ON public.saved_cards FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TABLE IF NOT EXISTS public.redeem_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  user_id UUID,
  order_id UUID,
  status TEXT DEFAULT 'available',
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.redeem_codes TO authenticated;
GRANT ALL ON public.redeem_codes TO service_role;
ALTER TABLE public.redeem_codes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Redeem codes manageable by admins and usable by users" ON public.redeem_codes;
CREATE POLICY "Redeem codes manageable by admins and usable by users" ON public.redeem_codes FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin') OR auth.uid() = user_id OR user_id IS NULL) WITH CHECK (public.has_role(auth.uid(), 'admin') OR auth.uid() = user_id OR user_id IS NULL);
CREATE TABLE IF NOT EXISTS public.game_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  game TEXT NOT NULL,
  player_id TEXT,
  username TEXT,
  server TEXT,
  region TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, game)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.game_profiles TO authenticated;
GRANT ALL ON public.game_profiles TO service_role;
ALTER TABLE public.game_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage own game profiles" ON public.game_profiles;
CREATE POLICY "Users can manage own game profiles" ON public.game_profiles FOR ALL TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin')) WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.inquiry_email_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inquiry_id UUID,
  recipient_email TEXT,
  subject TEXT,
  body TEXT,
  status TEXT DEFAULT 'sent',
  sent_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);
GRANT SELECT, INSERT ON public.inquiry_email_log TO authenticated;
GRANT ALL ON public.inquiry_email_log TO service_role;
ALTER TABLE public.inquiry_email_log ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can manage inquiry email log" ON public.inquiry_email_log;
CREATE POLICY "Admins can manage inquiry email log" ON public.inquiry_email_log FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE OR REPLACE FUNCTION public.log_admin_action(p_admin_id UUID, p_action_type TEXT, p_target_id TEXT DEFAULT NULL, p_details JSONB DEFAULT '{}'::jsonb)
RETURNS VOID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$ SELECT NULL::void $$;
CREATE OR REPLACE FUNCTION public.grant_role_by_email(p_email TEXT, p_role public.app_role)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_user_id UUID;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RETURN false;
  END IF;
  SELECT id INTO v_user_id FROM auth.users WHERE lower(email) = lower(p_email) LIMIT 1;
  IF v_user_id IS NULL THEN RETURN false; END IF;
  INSERT INTO public.user_roles(user_id, role) VALUES (v_user_id, p_role) ON CONFLICT (user_id, role) DO NOTHING;
  RETURN true;
END;
$$;
CREATE OR REPLACE FUNCTION public.revoke_role_by_email(p_email TEXT, p_role public.app_role)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_user_id UUID;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RETURN false;
  END IF;
  SELECT id INTO v_user_id FROM auth.users WHERE lower(email) = lower(p_email) LIMIT 1;
  IF v_user_id IS NULL THEN RETURN false; END IF;
  DELETE FROM public.user_roles WHERE user_id = v_user_id AND role = p_role;
  RETURN true;
END;
$$;
CREATE OR REPLACE FUNCTION public.list_admins()
RETURNS TABLE(user_id UUID, email TEXT, since TIMESTAMPTZ)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT ur.user_id, au.email::text, ur.created_at
  FROM public.user_roles ur
  LEFT JOIN auth.users au ON au.id = ur.user_id
  WHERE ur.role = 'admin'
  ORDER BY ur.created_at DESC
$$;
CREATE OR REPLACE FUNCTION public.list_users_with_admin_status()
RETURNS TABLE(user_id UUID, email TEXT, is_admin BOOLEAN)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT au.id, au.email::text, public.has_role(au.id, 'admin')
  FROM auth.users au
  ORDER BY au.created_at DESC
$$;
CREATE OR REPLACE FUNCTION public.submit_redeem_code(p_code TEXT, p_user_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_code public.redeem_codes;
BEGIN
  SELECT * INTO v_code FROM public.redeem_codes WHERE code = p_code LIMIT 1;
  IF v_code.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Invalid code');
  END IF;
  IF v_code.status <> 'available' THEN
    RETURN jsonb_build_object('success', false, 'message', 'Code already used');
  END IF;
  UPDATE public.redeem_codes SET status = 'used', user_id = p_user_id, used_at = now(), updated_at = now() WHERE id = v_code.id;
  RETURN jsonb_build_object('success', true, 'message', 'Code redeemed');
END;
$$;
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
CREATE TABLE IF NOT EXISTS public.payment_method_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  method_key TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  description TEXT,
  enabled BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.payment_method_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.payment_method_settings TO authenticated;
GRANT ALL ON public.payment_method_settings TO service_role;
ALTER TABLE public.payment_method_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can view payment methods" ON public.payment_method_settings;
CREATE POLICY "Anyone can view payment methods"
  ON public.payment_method_settings FOR SELECT
  USING (true);
DROP POLICY IF EXISTS "Admins can insert payment methods" ON public.payment_method_settings;
CREATE POLICY "Admins can insert payment methods"
  ON public.payment_method_settings FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can update payment methods" ON public.payment_method_settings;
CREATE POLICY "Admins can update payment methods"
  ON public.payment_method_settings FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can delete payment methods" ON public.payment_method_settings;
CREATE POLICY "Admins can delete payment methods"
  ON public.payment_method_settings FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE OR REPLACE FUNCTION public.pms_touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
DROP TRIGGER IF EXISTS trg_pms_updated_at ON public.payment_method_settings;
CREATE TRIGGER trg_pms_updated_at
  BEFORE UPDATE ON public.payment_method_settings
  FOR EACH ROW EXECUTE FUNCTION public.pms_touch_updated_at();
INSERT INTO public.payment_method_settings (method_key, display_name, description, enabled, sort_order) VALUES
  ('jazzcash',      'JazzCash',           'JazzCash mobile wallet',                 true, 10),
  ('easypaisa',     'EasyPaisa',          'EasyPaisa mobile wallet',                true, 20),
  ('stripe_card',   'Credit / Debit Card','Stripe card payments (Visa/Mastercard)', true, 30),
  ('paypro',        'PayPro',             'PayPro gateway',                         true, 40),
  ('xpay',          'XPay',               'XPay gateway',                           true, 50),
  ('binance',       'Binance / Crypto',   'Binance Pay & crypto deposits',          true, 60),
  ('bank_transfer', 'Bank Transfer',      'Direct bank transfer',                   true, 70),
  ('gopayfast',     'GoPayFast',          'GoPayFast gateway',                      true, 80)
ON CONFLICT (method_key) DO NOTHING;
ALTER TABLE public.site_banners
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS device_type TEXT,
  ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS position_x NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS position_y NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS zoom_level NUMERIC DEFAULT 100,
  ADD COLUMN IF NOT EXISTS light_intensity NUMERIC DEFAULT 45,
  ADD COLUMN IF NOT EXISTS light_color TEXT DEFAULT '#003C78',
  ADD COLUMN IF NOT EXISTS light_spread NUMERIC DEFAULT 70,
  ADD COLUMN IF NOT EXISTS light_enabled BOOLEAN DEFAULT true;
UPDATE public.site_banners
SET display_order = COALESCE(display_order, sort_order, 0)
WHERE display_order IS NULL;
ALTER TABLE public.inquiry_email_log
  ADD COLUMN IF NOT EXISTS customer_email TEXT,
  ADD COLUMN IF NOT EXISTS template_type TEXT,
  ADD COLUMN IF NOT EXISTS sent_by UUID;
ALTER TABLE public.redeem_codes
  ADD COLUMN IF NOT EXISTS player_id TEXT,
  ADD COLUMN IF NOT EXISTS username TEXT,
  ADD COLUMN IF NOT EXISTS redeem_code TEXT,
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS reviewed_by UUID,
  ADD COLUMN IF NOT EXISTS notes TEXT;
UPDATE public.redeem_codes SET redeem_code = code WHERE redeem_code IS NULL AND code IS NOT NULL;
ALTER TABLE public.redeem_codes ALTER COLUMN code DROP NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS redeem_codes_redeem_code_key ON public.redeem_codes(redeem_code) WHERE redeem_code IS NOT NULL;
ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS sent_at TIMESTAMPTZ DEFAULT now(),
  ADD COLUMN IF NOT EXISTS icon_url TEXT,
  ADD COLUMN IF NOT EXISTS action_url TEXT;
UPDATE public.notifications SET sent_at = COALESCE(sent_at, created_at, now()) WHERE sent_at IS NULL;
ALTER TABLE public.user_notifications
  ADD COLUMN IF NOT EXISTS read_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS delivered BOOLEAN DEFAULT true;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_schema = 'public'
      AND table_name = 'user_notifications'
      AND constraint_name = 'user_notifications_notification_id_fkey'
  ) THEN
    ALTER TABLE public.user_notifications
      ADD CONSTRAINT user_notifications_notification_id_fkey
      FOREIGN KEY (notification_id) REFERENCES public.notifications(id) ON DELETE CASCADE;
  END IF;
END $$;
ALTER TABLE public.pubg_accounts
  ADD COLUMN IF NOT EXISTS discount NUMERIC DEFAULT 0;
DROP FUNCTION IF EXISTS public.grant_role_by_email(text, public.app_role);
DROP FUNCTION IF EXISTS public.grant_role_by_email(text, text);
CREATE OR REPLACE FUNCTION public.grant_role_by_email(user_email TEXT, target_role public.app_role)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_user_id UUID;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin') THEN
    RETURN jsonb_build_object('success', false, 'message', 'Admin access required');
  END IF;

  SELECT id INTO v_user_id FROM auth.users WHERE lower(email) = lower(user_email) LIMIT 1;
  IF v_user_id IS NULL THEN
    SELECT id INTO v_user_id FROM public.profiles WHERE lower(email) = lower(user_email) LIMIT 1;
  END IF;

  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'User not found');
  END IF;

  INSERT INTO public.user_roles(user_id, role) VALUES (v_user_id, target_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN jsonb_build_object('success', true, 'message', 'Role granted successfully');
END;
$$;
DROP FUNCTION IF EXISTS public.revoke_role_by_email(text, public.app_role);
DROP FUNCTION IF EXISTS public.revoke_role_by_email(text, text);
CREATE OR REPLACE FUNCTION public.revoke_role_by_email(user_email TEXT, target_role public.app_role)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_user_id UUID;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin') THEN
    RETURN jsonb_build_object('success', false, 'message', 'Admin access required');
  END IF;

  SELECT id INTO v_user_id FROM auth.users WHERE lower(email) = lower(user_email) LIMIT 1;
  IF v_user_id IS NULL THEN
    SELECT id INTO v_user_id FROM public.profiles WHERE lower(email) = lower(user_email) LIMIT 1;
  END IF;

  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'User not found');
  END IF;

  DELETE FROM public.user_roles WHERE user_id = v_user_id AND role = target_role;
  RETURN jsonb_build_object('success', true, 'message', 'Role revoked successfully');
END;
$$;
DROP FUNCTION IF EXISTS public.submit_redeem_code(text, uuid);
DROP FUNCTION IF EXISTS public.submit_redeem_code(text, text, text);
CREATE OR REPLACE FUNCTION public.submit_redeem_code(
  p_player_id TEXT,
  p_redeem_code TEXT,
  p_username TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_existing_status TEXT;
BEGIN
  SELECT status INTO v_existing_status
  FROM public.redeem_codes
  WHERE redeem_code = p_redeem_code OR code = p_redeem_code
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object('success', false, 'duplicate', true, 'status', COALESCE(v_existing_status, 'pending'));
  END IF;

  INSERT INTO public.redeem_codes (player_id, redeem_code, code, username, status, user_id)
  VALUES (p_player_id, p_redeem_code, p_redeem_code, p_username, 'pending', auth.uid());

  RETURN jsonb_build_object('success', true, 'duplicate', false, 'status', 'pending');
EXCEPTION WHEN unique_violation THEN
  RETURN jsonb_build_object('success', false, 'duplicate', true, 'status', 'pending');
END;
$$;
GRANT EXECUTE ON FUNCTION public.grant_role_by_email(TEXT, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_role_by_email(TEXT, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_redeem_code(TEXT, TEXT, TEXT) TO anon, authenticated;
CREATE POLICY "Public read site-assets" ON storage.objects FOR SELECT USING (bucket_id = 'site-assets');
CREATE POLICY "Public read assets" ON storage.objects FOR SELECT USING (bucket_id = 'assets');
CREATE POLICY "Public read pubg-accounts" ON storage.objects FOR SELECT USING (bucket_id = 'pubg-accounts');
CREATE POLICY "Admins upload site-assets" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'site-assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update site-assets" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'site-assets' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'site-assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete site-assets" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'site-assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins upload assets" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update assets" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'assets' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete assets" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins upload pubg-accounts" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'pubg-accounts' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update pubg-accounts" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'pubg-accounts' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'pubg-accounts' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete pubg-accounts" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'pubg-accounts' AND public.has_role(auth.uid(), 'admin'));
CREATE TABLE IF NOT EXISTS public.redeem_codes_archive (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  original_id UUID,
  player_id TEXT,
  username TEXT,
  redeem_code TEXT UNIQUE,
  status TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID,
  archived_by UUID,
  archived_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.redeem_codes_archive TO authenticated;
GRANT ALL ON public.redeem_codes_archive TO service_role;
ALTER TABLE public.redeem_codes_archive ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins manage redeem archive" ON public.redeem_codes_archive;
CREATE POLICY "Admins manage redeem archive"
  ON public.redeem_codes_archive
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
ALTER TABLE public.redeem_codes REPLICA IDENTITY FULL;
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.redeem_codes;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS customer_email TEXT,
  ADD COLUMN IF NOT EXISTS customer_name TEXT;
ALTER TABLE public.orders_archive
  ADD COLUMN IF NOT EXISTS customer_email TEXT,
  ADD COLUMN IF NOT EXISTS customer_name TEXT;
INSERT INTO public.payment_method_settings (method_key, display_name, description, enabled, sort_order)
VALUES ('test_payment', 'Test Payment (Admin Only)', 'Internal test gateway; only visible to admin users on checkout.', true, 999)
ON CONFLICT (method_key) DO NOTHING;
CREATE OR REPLACE FUNCTION public.delete_old_pending_failed_orders()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.orders
  SET status = 'refund_review', updated_at = NOW()
  WHERE status = 'cancelled'
    AND created_at < NOW() - INTERVAL '30 seconds';

  INSERT INTO public.orders_archive (
    original_id, user_id, package_id, price, status, payment_method,
    transaction_id, player_id, currency_code, email_sent_at,
    product_type, product_name, product_code, product_amount,
    pkr_amount, exchange_rate, payment_screenshot_url,
    original_created_at, original_updated_at, archived_reason
  )
  SELECT id, user_id, package_id, price, status, payment_method,
    transaction_id, player_id, currency_code, email_sent_at,
    product_type, product_name, product_code, product_amount,
    pkr_amount, exchange_rate, payment_screenshot_url,
    created_at, updated_at, 'pending_timeout'
  FROM public.orders
  WHERE status = 'pending' AND created_at < NOW() - INTERVAL '1 hour';

  DELETE FROM public.orders
  WHERE status = 'pending' AND created_at < NOW() - INTERVAL '1 hour';

  INSERT INTO public.orders_archive (
    original_id, user_id, package_id, price, status, payment_method,
    transaction_id, player_id, currency_code, email_sent_at,
    product_type, product_name, product_code, product_amount,
    pkr_amount, exchange_rate, payment_screenshot_url,
    original_created_at, original_updated_at, archived_reason
  )
  SELECT id, user_id, package_id, price, status, payment_method,
    transaction_id, player_id, currency_code, email_sent_at,
    product_type, product_name, product_code, product_amount,
    pkr_amount, exchange_rate, payment_screenshot_url,
    created_at, updated_at, 'failed_timeout'
  FROM public.orders
  WHERE status = 'failed' AND created_at < NOW() - INTERVAL '24 hours';

  DELETE FROM public.orders
  WHERE status = 'failed' AND created_at < NOW() - INTERVAL '24 hours';
END;
$$;
CREATE OR REPLACE FUNCTION public.delete_old_pending_failed_orders()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Test Payment is an admin QA channel; it should behave like a cancelled card payment,
  -- never remain in normal pending order flow.
  UPDATE public.orders
  SET status = 'cancelled', updated_at = NOW()
  WHERE status = 'pending'
    AND payment_method = 'test_payment';

  UPDATE public.orders
  SET status = 'refund_review', updated_at = NOW()
  WHERE status = 'cancelled'
    AND created_at < NOW() - INTERVAL '30 seconds';

  INSERT INTO public.orders_archive (
    original_id, user_id, package_id, price, status, payment_method,
    transaction_id, player_id, currency_code, email_sent_at,
    product_type, product_name, product_code, product_amount,
    pkr_amount, exchange_rate, payment_screenshot_url,
    original_created_at, original_updated_at, archived_reason
  )
  SELECT id, user_id, package_id, price, status, payment_method,
    transaction_id, player_id, currency_code, email_sent_at,
    product_type, product_name, product_code, product_amount,
    pkr_amount, exchange_rate, payment_screenshot_url,
    created_at, updated_at, 'pending_timeout'
  FROM public.orders
  WHERE status = 'pending' AND created_at < NOW() - INTERVAL '30 minutes';

  DELETE FROM public.orders
  WHERE status = 'pending' AND created_at < NOW() - INTERVAL '30 minutes';

  INSERT INTO public.orders_archive (
    original_id, user_id, package_id, price, status, payment_method,
    transaction_id, player_id, currency_code, email_sent_at,
    product_type, product_name, product_code, product_amount,
    pkr_amount, exchange_rate, payment_screenshot_url,
    original_created_at, original_updated_at, archived_reason
  )
  SELECT id, user_id, package_id, price, status, payment_method,
    transaction_id, player_id, currency_code, email_sent_at,
    product_type, product_name, product_code, product_amount,
    pkr_amount, exchange_rate, payment_screenshot_url,
    created_at, updated_at, 'failed_timeout'
  FROM public.orders
  WHERE status = 'failed' AND created_at < NOW() - INTERVAL '24 hours';

  DELETE FROM public.orders
  WHERE status = 'failed' AND created_at < NOW() - INTERVAL '24 hours';
END;
$function$;
ALTER TABLE public.orders REPLICA IDENTITY FULL;
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;
CREATE OR REPLACE FUNCTION public.delete_old_pending_failed_orders()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE public.orders
  SET status = 'cancelled', updated_at = NOW()
  WHERE status = 'pending'
    AND payment_method = 'test_payment';

  UPDATE public.orders
  SET status = 'refund_review', updated_at = NOW()
  WHERE status = 'cancelled'
    AND created_at < NOW() - INTERVAL '30 seconds';

  -- Pending orders now stay visible for 24 hours (previously 30 minutes) so that a
  -- card charge that succeeded at the gateway but never reached our thank-you page
  -- is never silently removed from the admin panel.
  INSERT INTO public.orders_archive (
    original_id, user_id, package_id, price, status, payment_method,
    transaction_id, player_id, currency_code, email_sent_at,
    product_type, product_name, product_code, product_amount,
    pkr_amount, exchange_rate, payment_screenshot_url,
    customer_email, customer_name,
    original_created_at, original_updated_at, archived_reason
  )
  SELECT id, user_id, package_id, price, status, payment_method,
    transaction_id, player_id, currency_code, email_sent_at,
    product_type, product_name, product_code, product_amount,
    pkr_amount, exchange_rate, payment_screenshot_url,
    customer_email, customer_name,
    created_at, updated_at, 'pending_timeout'
  FROM public.orders
  WHERE status = 'pending' AND created_at < NOW() - INTERVAL '24 hours';

  DELETE FROM public.orders
  WHERE status = 'pending' AND created_at < NOW() - INTERVAL '24 hours';

  INSERT INTO public.orders_archive (
    original_id, user_id, package_id, price, status, payment_method,
    transaction_id, player_id, currency_code, email_sent_at,
    product_type, product_name, product_code, product_amount,
    pkr_amount, exchange_rate, payment_screenshot_url,
    customer_email, customer_name,
    original_created_at, original_updated_at, archived_reason
  )
  SELECT id, user_id, package_id, price, status, payment_method,
    transaction_id, player_id, currency_code, email_sent_at,
    product_type, product_name, product_code, product_amount,
    pkr_amount, exchange_rate, payment_screenshot_url,
    customer_email, customer_name,
    created_at, updated_at, 'failed_timeout'
  FROM public.orders
  WHERE status = 'failed' AND created_at < NOW() - INTERVAL '24 hours';

  DELETE FROM public.orders
  WHERE status = 'failed' AND created_at < NOW() - INTERVAL '24 hours';
END;
$function$;
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS gateway_payment_id text,
  ADD COLUMN IF NOT EXISTS gateway_order_id text;
CREATE INDEX IF NOT EXISTS idx_orders_gateway_payment_id
  ON public.orders (gateway_payment_id)
  WHERE gateway_payment_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_orders_gateway_order_id
  ON public.orders (gateway_order_id)
  WHERE gateway_order_id IS NOT NULL;
CREATE TABLE public.admin_section_reads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  section_key text NOT NULL CHECK (section_key IN ('orders', 'redeem_codes')),
  last_viewed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, section_key)
);
GRANT SELECT, INSERT, UPDATE ON public.admin_section_reads TO authenticated;
GRANT ALL ON public.admin_section_reads TO service_role;
ALTER TABLE public.admin_section_reads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view own section read state"
ON public.admin_section_reads
FOR SELECT
TO authenticated
USING (auth.uid() = user_id AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can create own section read state"
ON public.admin_section_reads
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update own section read state"
ON public.admin_section_reads
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id AND public.has_role(auth.uid(), 'admin'))
WITH CHECK (auth.uid() = user_id AND public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_admin_section_reads_updated_at
BEFORE UPDATE ON public.admin_section_reads
FOR EACH ROW EXECUTE FUNCTION public.pms_touch_updated_at();
ALTER TABLE public.admin_section_reads
  DROP CONSTRAINT IF EXISTS admin_section_reads_section_key_check;
ALTER TABLE public.admin_section_reads
  ADD CONSTRAINT admin_section_reads_section_key_check
  CHECK (section_key IN ('orders', 'redeem_codes', 'customer_inquiries'));
DROP POLICY IF EXISTS "Payment credentials viewable by all" ON public.payment_credentials;
DROP POLICY IF EXISTS "Only admins can read payment credentials" ON public.payment_credentials;
CREATE POLICY "Only admins can read payment credentials"
ON public.payment_credentials FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
REVOKE ALL ON public.payment_credentials FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payment_credentials TO authenticated;
GRANT ALL ON public.payment_credentials TO service_role;
ALTER FUNCTION public.pms_touch_updated_at() SET search_path = public;
REVOKE EXECUTE ON FUNCTION public.assign_default_role(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.assign_default_role(uuid) TO service_role;
REVOKE EXECUTE ON FUNCTION public.delete_old_pending_failed_orders() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_old_pending_failed_orders() TO service_role;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_role() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user_role() TO service_role;
CREATE OR REPLACE FUNCTION public.prevent_customer_order_tampering()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Allow service_role or admin user to update anything
  IF (current_setting('role', true) = 'service_role') OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin')) THEN
    RETURN NEW;
  END IF;

  -- Block status change to 'completed', 'paid', or 'succeeded' by non-admin customers
  IF NEW.status IS DISTINCT FROM OLD.status AND lower(NEW.status) IN ('completed', 'paid', 'succeeded', 'processing') THEN
    RAISE EXCEPTION 'Only payment gateways and admins can mark orders as completed or processing';
  END IF;

  -- Block changing price, package_id, transaction_id, pkr_amount, exchange_rate, or product details
  IF NEW.price IS DISTINCT FROM OLD.price 
     OR NEW.package_id IS DISTINCT FROM OLD.package_id 
     OR NEW.pkr_amount IS DISTINCT FROM OLD.pkr_amount 
     OR NEW.exchange_rate IS DISTINCT FROM OLD.exchange_rate 
     OR NEW.transaction_id IS DISTINCT FROM OLD.transaction_id THEN
    RAISE EXCEPTION 'Order pricing and package details cannot be modified by customer';
  END IF;

  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.prevent_customer_order_tampering() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.prevent_customer_order_tampering() TO service_role;
REVOKE EXECUTE ON FUNCTION public.grant_role_by_email(text, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.grant_role_by_email(text, public.app_role) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.revoke_role_by_email(text, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.revoke_role_by_email(text, public.app_role) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.list_admins() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_admins() TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.list_users_with_admin_status() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_users_with_admin_status() TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.log_admin_action(uuid, text, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.log_admin_action(uuid, text, text, jsonb) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.reset_auth_attempts(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reset_auth_attempts(uuid) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.check_auth_rate_limit(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_auth_rate_limit(text) TO anon, authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.increment_auth_attempts(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_auth_attempts(text) TO anon, authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO anon, authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.submit_redeem_code(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_redeem_code(text, text, text) TO anon, authenticated, service_role;
CREATE OR REPLACE FUNCTION public.list_admins()
RETURNS TABLE(user_id uuid, email text, since timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT ur.user_id, au.email::text, ur.created_at
  FROM public.user_roles ur
  LEFT JOIN auth.users au ON au.id = ur.user_id
  WHERE ur.role = 'admin'
    AND public.has_role(auth.uid(), 'admin')
  ORDER BY ur.created_at DESC
$$;
CREATE OR REPLACE FUNCTION public.list_users_with_admin_status()
RETURNS TABLE(user_id uuid, email text, is_admin boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT au.id, au.email::text, public.has_role(au.id, 'admin')
  FROM auth.users au
  WHERE public.has_role(auth.uid(), 'admin')
  ORDER BY au.created_at DESC
$$;
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS payment_return_token_hash text;
CREATE INDEX IF NOT EXISTS idx_orders_payment_return_token_hash
ON public.orders (payment_return_token_hash)
WHERE payment_return_token_hash IS NOT NULL;
ALTER TABLE public.orders_archive
ADD COLUMN IF NOT EXISTS payment_return_token_hash text;
CREATE TABLE public.shop_products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_title TEXT NOT NULL,
  price NUMERIC NOT NULL DEFAULT 0,
  original_price NUMERIC,
  price_prefix TEXT DEFAULT 'From',
  image_url TEXT,
  category TEXT NOT NULL DEFAULT 'growthgift',
  discount TEXT,
  badge TEXT,
  badge_color TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
GRANT SELECT ON public.shop_products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shop_products TO authenticated;
GRANT ALL ON public.shop_products TO service_role;
ALTER TABLE public.shop_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view active shop products"
ON public.shop_products FOR SELECT
USING (is_active = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert shop products"
ON public.shop_products FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update shop products"
ON public.shop_products FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete shop products"
ON public.shop_products FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_shop_products_updated_at
BEFORE UPDATE ON public.shop_products
FOR EACH ROW EXECUTE FUNCTION public.pms_touch_updated_at();
ALTER PUBLICATION supabase_realtime ADD TABLE public.shop_products;
ALTER TABLE public.shop_products REPLICA IDENTITY FULL;
CREATE TABLE public.crypto_coins (
  code text PRIMARY KEY,
  display_name text NOT NULL,
  network text NOT NULL,
  needs_memo boolean NOT NULL DEFAULT false,
  enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.crypto_coins TO anon, authenticated;
GRANT UPDATE ON public.crypto_coins TO authenticated;
GRANT ALL ON public.crypto_coins TO service_role;
ALTER TABLE public.crypto_coins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read coins" ON public.crypto_coins FOR SELECT USING (true);
CREATE POLICY "Admins update coins" ON public.crypto_coins FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
INSERT INTO public.crypto_coins (code, display_name, network, needs_memo, sort_order) VALUES
('usdttrc20','USDT (TRC-20)','TRON',false,10),
('usdtbsc','USDT (BEP-20)','BNB Smart Chain',false,20),
('usdtmatic','USDT (Polygon)','Polygon',false,30),
('usdterc20','USDT (ERC-20)','Ethereum',false,40),
('usdc','USDC (ERC-20)','Ethereum',false,50),
('usdcmatic','USDC (Polygon)','Polygon',false,60),
('usdcbsc','USDC (BEP-20)','BNB Smart Chain',false,70),
('btc','Bitcoin (BTC)','Bitcoin',false,80),
('eth','Ethereum (ETH)','Ethereum',false,90),
('ltc','Litecoin (LTC)','Litecoin',false,100),
('bch','Bitcoin Cash','Bitcoin Cash',false,110),
('trx','Tron (TRX)','TRON',false,120),
('dash','Dash','Dash',false,130),
('maticmainnet','Polygon (MATIC)','Polygon',false,140),
('dai','Dai','Ethereum',false,150),
('shib','Shiba Inu (ERC-20)','Ethereum',false,160),
('doge','Dogecoin','Dogecoin',false,170),
('xrp','Ripple (XRP)','XRP Ledger',true,180),
('ton','The Open Network (TON)','TON',true,190);
CREATE TABLE public.crypto_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  public_order_id text NOT NULL,
  gateway_payment_id text NOT NULL UNIQUE,
  pay_currency text NOT NULL,
  pay_amount numeric NOT NULL,
  pay_address text NOT NULL,
  payin_extra_id text,
  usd_amount numeric NOT NULL,
  user_amount numeric NOT NULL,
  user_currency text NOT NULL,
  actually_paid numeric DEFAULT 0,
  gateway_status text NOT NULL DEFAULT 'waiting',
  status text NOT NULL DEFAULT 'pending',
  status_token_hash text NOT NULL,
  expires_at timestamptz,
  partial_deadline timestamptz,
  settled_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.crypto_payments TO authenticated;
GRANT ALL ON public.crypto_payments TO service_role;
ALTER TABLE public.crypto_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read crypto payments" ON public.crypto_payments FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin'));
CREATE TABLE public.fx_rates_cache (
  base text PRIMARY KEY,
  rates jsonb NOT NULL,
  fetched_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.fx_rates_cache TO service_role;
ALTER TABLE public.fx_rates_cache ENABLE ROW LEVEL SECURITY;
INSERT INTO public.payment_method_settings (method_key, display_name, description, enabled, sort_order)
SELECT 'crypto','Crypto Payment','USDT, BTC, ETH and more — all countries', true, 200
WHERE NOT EXISTS (SELECT 1 FROM public.payment_method_settings WHERE method_key='crypto');
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crypto_coins TO authenticated;
CREATE TABLE IF NOT EXISTS public.crypto_payments (
  actually_paid numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  gateway_payment_id text,
  gateway_status text,
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  notes text,
  order_id text,
  partial_deadline text,
  pay_address text,
  pay_amount numeric DEFAULT 0,
  pay_currency text,
  payin_extra_id text,
  public_order_id text,
  settled_at timestamptz,
  status text,
  status_token_hash text,
  updated_at timestamptz DEFAULT now(),
  usd_amount numeric DEFAULT 0,
  user_amount numeric DEFAULT 0,
  user_currency text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crypto_payments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fx_rates_cache TO authenticated;
ALTER TABLE public.inquiry_email_log ADD COLUMN IF NOT EXISTS sent_by text;
ALTER TABLE public.inquiry_email_log ADD COLUMN IF NOT EXISTS template_type text;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS action_url text;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS icon_url text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS customer_name text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS gateway_order_id text;
ALTER TABLE public.orders_archive ADD COLUMN IF NOT EXISTS customer_name text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS blocked_at timestamptz;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS total_orders numeric DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS total_spent numeric DEFAULT 0;
ALTER TABLE public.redeem_codes ADD COLUMN IF NOT EXISTS notes text;
ALTER TABLE public.redeem_codes ADD COLUMN IF NOT EXISTS redeem_code text;
ALTER TABLE public.redeem_codes ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;
ALTER TABLE public.redeem_codes ADD COLUMN IF NOT EXISTS reviewed_by uuid;
ALTER TABLE public.redeem_codes ADD COLUMN IF NOT EXISTS source_site text;
ALTER TABLE public.redeem_codes ADD COLUMN IF NOT EXISTS username text;
ALTER TABLE public.redeem_codes_archive ADD COLUMN IF NOT EXISTS source_site text;
ALTER TABLE public.site_banners ADD COLUMN IF NOT EXISTS device_type text;
ALTER TABLE public.site_banners ADD COLUMN IF NOT EXISTS display_order numeric DEFAULT 0;
ALTER TABLE public.site_banners ADD COLUMN IF NOT EXISTS light_color text;
ALTER TABLE public.site_banners ADD COLUMN IF NOT EXISTS light_enabled boolean DEFAULT false;
ALTER TABLE public.site_banners ADD COLUMN IF NOT EXISTS light_intensity numeric DEFAULT 0;
ALTER TABLE public.site_banners ADD COLUMN IF NOT EXISTS light_spread numeric DEFAULT 0;
ALTER TABLE public.site_banners ADD COLUMN IF NOT EXISTS position_x numeric DEFAULT 0;
ALTER TABLE public.site_banners ADD COLUMN IF NOT EXISTS position_y numeric DEFAULT 0;
ALTER TABLE public.site_banners ADD COLUMN IF NOT EXISTS zoom_level numeric DEFAULT 0;
ALTER TABLE public.user_notifications ADD COLUMN IF NOT EXISTS delivered boolean DEFAULT false;
ALTER TABLE public.redeem_codes ADD COLUMN IF NOT EXISTS source_site text;
ALTER TABLE public.redeem_codes_archive ADD COLUMN IF NOT EXISTS source_site text;
CREATE OR REPLACE FUNCTION public.registry_submit_redeem_code(
  p_player_id text,
  p_redeem_code text,
  p_username text,
  p_source_site text DEFAULT 'unknown',
  p_status text DEFAULT 'pending'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_status TEXT;
  v_site TEXT;
  v_code TEXT := btrim(p_redeem_code);
BEGIN
  IF v_code IS NULL OR length(v_code) = 0 THEN
    RETURN jsonb_build_object('success', false, 'duplicate', false, 'status', 'invalid', 'error', 'empty_code');
  END IF;

  SELECT status, source_site INTO v_status, v_site
  FROM public.redeem_codes
  WHERE upper(redeem_code) = upper(v_code) OR upper(code) = upper(v_code)
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object('success', false, 'duplicate', true,
      'status', COALESCE(v_status, 'pending'), 'source_site', v_site);
  END IF;

  SELECT status, source_site INTO v_status, v_site
  FROM public.redeem_codes_archive
  WHERE upper(redeem_code) = upper(v_code)
  ORDER BY archived_at DESC
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object('success', false, 'duplicate', true,
      'status', COALESCE(v_status, 'already_used'), 'source_site', v_site, 'archived', true);
  END IF;

  INSERT INTO public.redeem_codes (player_id, redeem_code, code, username, status, user_id, source_site)
  VALUES (p_player_id, v_code, v_code, p_username,
          COALESCE(NULLIF(p_status, ''), 'pending'), auth.uid(), p_source_site);

  RETURN jsonb_build_object('success', true, 'duplicate', false,
    'status', COALESCE(NULLIF(p_status, ''), 'pending'), 'source_site', p_source_site);
EXCEPTION WHEN unique_violation THEN
  RETURN jsonb_build_object('success', false, 'duplicate', true, 'status', 'pending');
END;
$function$;
CREATE OR REPLACE FUNCTION public.registry_check_redeem_code(p_redeem_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_status TEXT;
  v_site TEXT;
  v_code TEXT := btrim(p_redeem_code);
BEGIN
  SELECT status, source_site INTO v_status, v_site
  FROM public.redeem_codes
  WHERE upper(redeem_code) = upper(v_code) OR upper(code) = upper(v_code)
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object('exists', true, 'status', COALESCE(v_status, 'pending'), 'source_site', v_site);
  END IF;

  SELECT status, source_site INTO v_status, v_site
  FROM public.redeem_codes_archive
  WHERE upper(redeem_code) = upper(v_code)
  ORDER BY archived_at DESC
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object('exists', true, 'status', COALESCE(v_status, 'already_used'), 'source_site', v_site, 'archived', true);
  END IF;

  RETURN jsonb_build_object('exists', false, 'status', 'new');
END;
$function$;
CREATE INDEX IF NOT EXISTS idx_redeem_codes_code_upper ON public.redeem_codes (upper(redeem_code));
CREATE INDEX IF NOT EXISTS idx_redeem_codes_archive_code_upper ON public.redeem_codes_archive (upper(redeem_code));
CREATE OR REPLACE FUNCTION public.registry_update_redeem_status(
  p_redeem_code text,
  p_status text,
  p_source_site text DEFAULT 'unknown',
  p_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_code TEXT := btrim(p_redeem_code);
  v_status TEXT := lower(btrim(p_status));
  v_found INT := 0;
BEGIN
  IF v_code IS NULL OR length(v_code) = 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'empty_code');
  END IF;

  IF v_status NOT IN ('pending', 'approved', 'already_used', 'invalid', 'rejected') THEN
    RETURN jsonb_build_object('success', false, 'error', 'invalid_status');
  END IF;

  UPDATE public.redeem_codes
  SET status = v_status,
      notes = COALESCE(p_notes, notes),
      reviewed_at = now(),
      updated_at = now()
  WHERE upper(redeem_code) = upper(v_code) OR upper(code) = upper(v_code);
  GET DIAGNOSTICS v_found = ROW_COUNT;

  IF v_found = 0 THEN
    UPDATE public.redeem_codes_archive
    SET status = v_status,
        notes = COALESCE(p_notes, notes),
        reviewed_at = now(),
        updated_at = now()
    WHERE upper(redeem_code) = upper(v_code);
    GET DIAGNOSTICS v_found = ROW_COUNT;

    IF v_found = 0 THEN
      -- Code not seen anywhere yet: record it directly with the given status
      INSERT INTO public.redeem_codes (player_id, redeem_code, code, username, status, source_site, notes, reviewed_at)
      VALUES ('Registry update', v_code, v_code, 'Registry', v_status, p_source_site, p_notes, now());
      RETURN jsonb_build_object('success', true, 'created', true, 'status', v_status);
    END IF;
  END IF;

  RETURN jsonb_build_object('success', true, 'created', false, 'status', v_status, 'updated', v_found);
END;
$function$;
DROP POLICY IF EXISTS "Users can view own orders and admins all orders" ON public.orders;
CREATE POLICY "Users can view own orders and admins all orders" ON public.orders
FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'admin')
  OR (
    auth.uid() = user_id
    AND NOT (
      lower(coalesce(status,'')) IN ('refund_review','cancelled','refunded','failed')
      AND created_at < now() - interval '20 days'
    )
  )
);
GRANT ALL ON public.crypto_coins TO service_role;
ALTER TABLE public.crypto_coins ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.crypto_payments TO service_role;
ALTER TABLE public.crypto_payments ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.fx_rates_cache TO service_role;
ALTER TABLE public.fx_rates_cache ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION public.list_admins() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.list_users_with_admin_status() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.list_admins(), public.list_users_with_admin_status() TO service_role;
DROP POLICY IF EXISTS "Analytics insertable by all and viewable by admins" ON public.analytics;
CREATE POLICY "Analytics submitted without reads" ON public.analytics FOR INSERT TO anon, authenticated WITH CHECK (user_id IS NULL OR user_id = (select auth.uid()));
CREATE POLICY "Admin analytics read" ON public.analytics FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
REVOKE SELECT, UPDATE ON public.analytics FROM anon;
DROP POLICY IF EXISTS "Live users accessible" ON public.live_users;
CREATE POLICY "Admin live users read" ON public.live_users FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
REVOKE ALL ON public.live_users FROM anon;
CREATE UNIQUE INDEX IF NOT EXISTS live_users_session_key ON public.live_users(session_id);
CREATE INDEX IF NOT EXISTS orders_user_created_idx ON public.orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS inquiries_user_created_idx ON public.customer_inquiries(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS game_profiles_user_idx ON public.game_profiles(user_id);
CREATE INDEX IF NOT EXISTS notifications_user_idx ON public.user_notifications(user_id);
CREATE INDEX IF NOT EXISTS profiles_user_idx ON public.profiles(user_id);
