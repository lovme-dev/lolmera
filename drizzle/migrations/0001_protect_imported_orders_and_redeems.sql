DROP TRIGGER IF EXISTS orders_prevent_customer_tampering ON public.orders;
CREATE TRIGGER orders_prevent_customer_tampering BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.prevent_customer_order_tampering();
DROP POLICY IF EXISTS "Users can create orders" ON public.orders;
CREATE POLICY "Users can create orders" ON public.orders FOR INSERT TO authenticated WITH CHECK (((select auth.uid()) = user_id AND status = 'pending') OR (select public.has_role((select auth.uid()), 'admin')));
DROP POLICY IF EXISTS "Redeem codes manageable by admins and usable by users" ON public.redeem_codes;
CREATE POLICY "Redeem codes manageable by admins and usable by users" ON public.redeem_codes FOR ALL TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')) OR (select auth.uid()) = user_id) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) OR (select auth.uid()) = user_id);
REVOKE EXECUTE ON FUNCTION public.registry_update_redeem_status(text,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.registry_update_redeem_status(text,text,text,text) TO service_role;
CREATE OR REPLACE FUNCTION public.validate_redeem_submission_status() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role' AND NOT coalesce(public.has_role(auth.uid(),'admin'),false) AND coalesce(NEW.status,'pending') NOT IN ('pending','invalid') THEN
  RAISE EXCEPTION 'Only admins and the verified registry can approve redeem codes';
 END IF;
 RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.validate_redeem_submission_status() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.validate_redeem_submission_status() TO service_role;
DROP TRIGGER IF EXISTS validate_redeem_submission_status ON public.redeem_codes;
CREATE TRIGGER validate_redeem_submission_status BEFORE INSERT OR UPDATE OF status ON public.redeem_codes FOR EACH ROW EXECUTE FUNCTION public.validate_redeem_submission_status();