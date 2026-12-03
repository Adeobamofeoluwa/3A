/*
# Update public_site_settings view to include video URL columns

1. Modified Views
- `public_site_settings` — dropped and recreated to include 7 new video URL columns:
  hero_video_url, services_video_url, about_video_url, stats_video_url,
  testimonials_video_url, quote_video_url, contact_video_url

2. Security
- View remains security_invoker (inherits RLS from site_settings).
- Grants re-applied: SELECT to anon + authenticated so the Data API can read settings.
*/

DROP VIEW IF EXISTS public_site_settings;

CREATE VIEW public_site_settings AS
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
  logo_border_radius,
  favicon_url,
  hero_video_url,
  services_video_url,
  about_video_url,
  stats_video_url,
  testimonials_video_url,
  quote_video_url,
  contact_video_url,
  created_at,
  updated_at
FROM site_settings;

GRANT SELECT ON public_site_settings TO anon, authenticated;
