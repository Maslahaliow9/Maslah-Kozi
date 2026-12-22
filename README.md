# Maslah Kozi – KCSE Career Guide (PWA)
Plan · Build · Achieve. Enter KCSE grades → mean grade, levels, estimated cluster points, matching courses, PDF report and result slip.

## Files
All files live in the repository root (no folders). Upload everything: index.html, index.css, app.js, courses.json, manifest.json, sw.js, admin.html, supabase.sql, icons and photos.

## Backend
Supabase project `maslah-kozi` is already connected. Schema is in `supabase.sql` (already applied).
Create your admin login in Supabase → Authentication → Users → Add user, and turn off public sign-ups (Authentication → Sign In / Providers).
Payments: customer pays to M-Pesa, submits code → open `/admin.html` → tick Paid → customer unlocks for 30 days.

## Updating data
Edit `courses.json` to refresh programmes and cut-off bands (cluster = √((r/48)×(t/84))×48).

## Deploy
Cloudflare Pages → connect this repo → no build command → output directory `/`. Then add the site to Google Search Console.
