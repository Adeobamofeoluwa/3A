/*
# Replace fake admin gate with real Supabase authentication

## Overview
The previous admin protection was fake: a sessionStorage flag that anyone could
set in the browser console, combined with a plaintext password stored in
site_settings that anyone could read via the public API. This migration replaces
that with real authentication.

## Changes

### 1. New column: site_settings.admin_email
- Stores the email address of the Supabase auth account that is the admin.
- Used by the is_admin() function to check if the current user is the admin.
- Defaults to 'admin@3afurniture.workshop' so it works out of the box.

### 2. New function: is_admin()
- SECURITY DEFINER function that returns true if auth.uid() matches the user
  whose email is stored in site_settings.admin_email.
- This is the single source of truth for "is the current user the admin?"

### 3. RLS policy changes — lock down admin-only writes
The following tables previously allowed anyone (anon) to INSERT/UPDATE/DELETE.
Now only the authenticated admin can do those operations. Public SELECT
remains for works, exhibitions, testimonials (visitors need to see them).

Tables locked down (write restricted to admin):
- works: SELECT stays public; INSERT/UPDATE/DELETE now require is_admin()
- exhibitions: SELECT stays public; INSERT/UPDATE/DELETE now require is_admin()
- testimonials: SELECT stays public; INSERT/UPDATE/DELETE now require is_admin()
- site_settings: SELECT stays public (but admin_email/admin_username/admin_password
  columns are excluded from the public select via a security_invoker view);
  UPDATE now requires is_admin()

Tables that STAY fully public (visitor submissions):
- work_likes, work_reviews, bookings, contact_messages, quote_requests
  These are visitor-facing forms. They keep anon INSERT. SELECT/UPDATE/DELETE
  stays as-is to avoid breaking existing functionality.

### 4. New view: public_site_settings
- A security_invoker view over site_settings that EXCLUDES the
  admin_username and admin_password columns.
- The public frontend reads settings through this view so plaintext
  credentials are never exposed to visitors.
- The admin panel (authenticated) reads directly from site_settings.

### 5. Grants
- public_site_settings: SELECT granted to anon, authenticated
- site_settings: SELECT/UPDATE granted to authenticated only (admin reads/writes
  directly); anon SELECT is revoked so the plaintext columns are not reachable
  by the anon key.
- is_admin(): EXECUTE granted to authenticated (needed for policy evaluation).

## Notes
1. The admin auth account is created separately via an edge function
   (setup-admin) on first login. The email must match site_settings.admin_email.
2. Existing data in all tables is preserved — only policies change.
3. The admin_username and admin_password columns are kept in the table for
   backward compatibility but are no longer used for authentication. They
   are excluded from the public view.
*/

-- ============================================================
-- 1. Add admin_email column to site_settings
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'site_settings' AND column_name = 'admin_email'
  ) THEN
    ALTER TABLE site_settings ADD COLUMN admin_email text DEFAULT 'admin@3afurniture.workshop';
  END IF;
END $$;

-- ============================================================
-- 2. Create is_admin() function
-- ============================================================
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM site_settings
    WHERE id = 1
      AND admin_email = (
        SELECT email FROM auth.users WHERE id = auth.uid()
      )
  );
$$;

-- Only authenticated users need to call this (it's used in policies)
REVOKE EXECUTE ON FUNCTION is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION is_admin() TO authenticated;

-- ============================================================
-- 3. Create public_site_settings view (excludes sensitive columns)
-- ============================================================
CREATE OR REPLACE VIEW public_site_settings AS
SELECT
  id,
  site_name,
  logo_url,
  tagline,
  hero_title,
  hero_subtitle,
  hero_image_url,
  about_title,
  about_text,
  about_image_url,
  contact_email,
  primary_color,
  secondary_color,
  accent_color,
  footer_text,
  admin_link_label,
  admin_link_visible,
  instagram_url,
  facebook_url,
  whatsapp_url,
  created_at,
  updated_at
FROM site_settings;

ALTER VIEW public_site_settings SET (security_invoker = true);

GRANT SELECT ON public_site_settings TO anon, authenticated;

-- ============================================================
-- 4. Lock down site_settings: revoke anon, grant authenticated
-- ============================================================
REVOKE ALL ON site_settings FROM anon;
GRANT SELECT, UPDATE ON site_settings TO authenticated;

-- Replace update policy to require is_admin()
DROP POLICY IF EXISTS "anon_update_site_settings" ON site_settings;
DROP POLICY IF EXISTS "admin_update_site_settings" ON site_settings;
CREATE POLICY "admin_update_site_settings"
ON site_settings FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- Admin can also read the full table (with sensitive columns)
DROP POLICY IF EXISTS "anon_select_site_settings" ON site_settings;
DROP POLICY IF EXISTS "admin_select_site_settings" ON site_settings;
CREATE POLICY "admin_select_site_settings"
ON site_settings FOR SELECT
TO authenticated
USING (is_admin());

-- ============================================================
-- 5. Lock down works table — admin-only writes
-- ============================================================
DROP POLICY IF EXISTS "anon_insert_works" ON works;
CREATE POLICY "admin_insert_works"
ON works FOR INSERT
TO authenticated
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "anon_update_works" ON works;
CREATE POLICY "admin_update_works"
ON works FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "anon_delete_works" ON works;
CREATE POLICY "admin_delete_works"
ON works FOR DELETE
TO authenticated
USING (is_admin());

-- Revoke write grants from anon, keep for authenticated
REVOKE INSERT, UPDATE, DELETE ON works FROM anon;

-- ============================================================
-- 6. Lock down exhibitions table — admin-only writes
-- ============================================================
DROP POLICY IF EXISTS "anon_insert_exhibitions" ON exhibitions;
CREATE POLICY "admin_insert_exhibitions"
ON exhibitions FOR INSERT
TO authenticated
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "anon_update_exhibitions" ON exhibitions;
CREATE POLICY "admin_update_exhibitions"
ON exhibitions FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "anon_delete_exhibitions" ON exhibitions;
CREATE POLICY "admin_delete_exhibitions"
ON exhibitions FOR DELETE
TO authenticated
USING (is_admin());

REVOKE INSERT, UPDATE, DELETE ON exhibitions FROM anon;

-- ============================================================
-- 7. Lock down testimonials table — admin-only writes
-- ============================================================
DROP POLICY IF EXISTS "anon_insert_testimonials" ON testimonials;
CREATE POLICY "admin_insert_testimonials"
ON testimonials FOR INSERT
TO authenticated
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "anon_update_testimonials" ON testimonials;
CREATE POLICY "admin_update_testimonials"
ON testimonials FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "anon_delete_testimonials" ON testimonials;
CREATE POLICY "admin_delete_testimonials"
ON testimonials FOR DELETE
TO authenticated
USING (is_admin());

REVOKE INSERT, UPDATE, DELETE ON testimonials FROM anon;

-- ============================================================
-- 8. Lock down bookings — admin-only UPDATE/DELETE, public INSERT/SELECT stays
-- ============================================================
DROP POLICY IF EXISTS "anon_update_bookings" ON bookings;
CREATE POLICY "admin_update_bookings"
ON bookings FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "anon_delete_bookings" ON bookings;
CREATE POLICY "admin_delete_bookings"
ON bookings FOR DELETE
TO authenticated
USING (is_admin());

REVOKE UPDATE, DELETE ON bookings FROM anon;

-- ============================================================
-- 9. Lock down contact_messages — admin-only DELETE, public INSERT/SELECT stays
-- ============================================================
DROP POLICY IF EXISTS "anon_delete_contact_messages" ON contact_messages;
CREATE POLICY "admin_delete_contact_messages"
ON contact_messages FOR DELETE
TO authenticated
USING (is_admin());

REVOKE DELETE ON contact_messages FROM anon;

-- ============================================================
-- 10. Lock down quote_requests — admin-only UPDATE/DELETE
-- ============================================================
DROP POLICY IF EXISTS "anon_update_quote_requests" ON quote_requests;
CREATE POLICY "admin_update_quote_requests"
ON quote_requests FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "anon_delete_quote_requests" ON quote_requests;
CREATE POLICY "admin_delete_quote_requests"
ON quote_requests FOR DELETE
TO authenticated
USING (is_admin());

REVOKE UPDATE, DELETE ON quote_requests FROM anon;
