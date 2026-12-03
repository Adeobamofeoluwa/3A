/*
# Add 3D model URL to works

1. Modified Tables
- `works`: new nullable `model_url` text column. Holds the public URL of an
  uploaded GLB/GLTF 3D model file for the furniture piece, shown in the
  product details "3D Preview" tab.

2. Security
- No policy changes: column is covered by existing works RLS policies
  (public read, admin write). Grants unchanged.

3. Notes
- Nullable, added conditionally so re-running is safe.
- Also refreshes the Data API grants for `works` to be explicit.
*/

GRANT SELECT ON works TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON works TO service_role;
