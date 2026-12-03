/*
# Add logo border radius and favicon URL to site_settings

1. Modified Tables
- `site_settings`
  - Added `logo_border_radius` (text, default 'rounded') — controls the logo shape:
    'circle' = fully round, 'rounded' = slightly rounded corners, 'square' = sharp corners
  - Added `favicon_url` (text, nullable) — custom favicon image URL uploaded from admin panel

2. Security
- No RLS changes — site_settings already has existing policies for anon/authenticated access.
- The new columns inherit the same access as the rest of the table (UPDATE via authenticated, SELECT via anon, authenticated).

3. Notes
- The logo_border_radius accepts three values: 'circle', 'rounded', 'square'.
- When favicon_url is null, the default favicon.svg is used.
*/

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'site_settings' AND column_name = 'logo_border_radius') THEN
    ALTER TABLE site_settings ADD COLUMN logo_border_radius text DEFAULT 'rounded';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'site_settings' AND column_name = 'favicon_url') THEN
    ALTER TABLE site_settings ADD COLUMN favicon_url text;
  END IF;
END $$;
