# Project memory

## Product intent & audience

- Furniture workshop website with an admin panel and an Android app wrapper
- Admin panel is for the owner/internal staff to manage content/data
- Admin access is restricted to a single owner account; no public sign-up
- Owner wants a visually rich, interactive site inspired by Three.js showcase sites

## Brand personality & voice

- Not yet established in copy; pending user input
- Aesthetic leanings: warm wood tones, workshop/sunlight atmosphere, premium craftsmanship feel

## Visual design & UX direction

- Hero includes a real 3D scene (Three.js): floating wooden panels, rings, and discs drifting and tilting in 3D space
- Scene reacts to mouse/touch movement (parallax tilt + depth shift)
- Warm wood-tone palette and soft directional lighting evoking a workshop
- 3D scene ALWAYS shows, layered on top of admin-uploaded hero image/video (changed from original fallback-only behavior — user wanted shapes visible alongside their uploaded photo)
- Dark overlay keeps title text readable over image + 3D layers
- Animation pauses when hero scrolls off-screen (battery/perf consideration)
- There is also a "door intro" animation that plays on fresh page load before the hero
- Responsive/mobile-first expected (Android wrapper)

## Decisions, constraints & rationale

- Tech stack: Vite + React + Three.js
- Architecture: web frontend + admin panel + Android app wrapper
- Backend uses edge functions (likely Supabase) for auth/setup status
- Single-admin model: only one admin account can exist
  - Server-side edge function blocks creation of additional accounts
  - Login page checks setup status via edge function and hides sign-up link once account exists
- 3D scene layering order: uploaded image/video backdrop → 3D shapes → dark overlay → text content
- Deployment includes build + deploy step (CI or manual)

## Open questions & assumptions

- 3D shape intensity over the uploaded photo (count, size, transparency) not yet tuned — user may ask to adjust
- Whether to extend 3D treatment to other sections (stats band background, card tilt effects) — user open to it
- Assuming Android wrapper is WebView/Capacitor/TWA-style
- Unknown: full data model, API surface, exact styling system
- Unknown: whether admin panel is separate route tree or separate app
- Unknown: exact backend provider (Supabase inferred from edge functions + auth)