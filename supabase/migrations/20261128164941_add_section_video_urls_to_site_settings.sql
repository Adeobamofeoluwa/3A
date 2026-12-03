/*
# Add per-section video URLs to site_settings

1. Modified Tables
- `site_settings`
  - `hero_video_url` (text, nullable) — video background for hero section
  - `services_video_url` (text, nullable) — video background for services section
  - `about_video_url` (text, nullable) — video background for about section
  - `stats_video_url` (text, nullable) — video background for stats section
  - `testimonials_video_url` (text, nullable) — video background for testimonials section
  - `quote_video_url` (text, nullable) — video background for quote section
  - `contact_video_url` (text, nullable) — video background for contact section

2. Security
- No RLS changes — new columns inherit existing site_settings policies.
- The public view will be updated separately to expose these columns.

3. Notes
- Each video URL is optional. When null, the section falls back to its existing image or solid color background.
- Videos are uploaded via the admin panel to the work-images storage bucket (same as images).
*/

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'site_settings' AND column_name = 'hero_video_url') THEN
    ALTER TABLE site_settings ADD COLUMN hero_video_url text;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'site_settings' AND column_name = 'services_video_url') THEN
    ALTER TABLE site_settings ADD COLUMN services_video_url text;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'site_settings' AND column_name = 'about_video_url') THEN
    ALTER TABLE site_settings ADD COLUMN about_video_url text;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'site_settings' AND column_name = 'stats_video_url') THEN
    ALTER TABLE site_settings ADD COLUMN stats_video_url text;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'site_settings' AND column_name = 'testimonials_video_url') THEN
    ALTER TABLE site_settings ADD COLUMN testimonials_video_url text;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'site_settings' AND column_name = 'quote_video_url') THEN
    ALTER TABLE site_settings ADD COLUMN quote_video_url text;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'site_settings' AND column_name = 'contact_video_url') THEN
    ALTER TABLE site_settings ADD COLUMN contact_video_url text;
  END IF;
END $$;
