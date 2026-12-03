/*
# Update public_site_settings view to include logo_border_radius and favicon_url

1. Modified Views
- `public_site_settings` — dropped and recreated to include two new columns:
  - `logo_border_radius` (text) — controls logo shape: 'circle', 'rounded', or 'square'
  - `favicon_url` (text) — custom favicon image URL

2. Security
- The view uses security_invoker and inherits RLS from site_settings.
- Grants SELECT to anon and authenticated so the frontend can read settings.
*/

DROP VIEW IF EXISTS public_site_settings;

CREATE VIEW public_site_settings
WITH (security_invoker = true) AS
SELECT
  id, site_name, logo_url, tagline, hero_title, hero_subtitle,
  hero_image_url, about_title, about_text, about_image_url,
  contact_email, primary_color, secondary_color, accent_color,
  footer_text, admin_link_label, admin_link_visible,
  instagram_url, facebook_url, whatsapp_url,
  logo_border_radius, favicon_url,
  created_at, updated_at
FROM site_settings;

GRANT SELECT ON public_site_settings TO anon, authenticated;
