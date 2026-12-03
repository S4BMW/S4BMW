# S4BMW Support Group Portal

A Vite + React + Supabase membership-registration starter.

## Files to upload to GitHub
Upload the **contents** of this folder into the repository root. The root should contain:
- `package.json`
- `index.html`
- `vite.config.js`
- `src/`
- `supabase/`

Do not upload only the ZIP file or nest these files inside another folder.

## Vercel settings
- Framework Preset: Vite
- Root Directory: `./`
- Install Command: `npm install` (or leave default)
- Build Command: `npm run build`
- Output Directory: `dist`

Set these environment variables in Vercel:
- `VITE_SUPABASE_URL` = your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` = your Supabase publishable/anon key

Redeploy after uploading files or changing environment variables.

## Supabase setup
1. Open Supabase SQL Editor.
2. Run `supabase/schema.sql`.
3. In Supabase Authentication, create/confirm the administrator login.
4. Run the final INSERT statement in `schema.sql` (uncomment it and use the admin email) to add that account to the portal admin allow-list.

The public registration form can insert member records. Only an authenticated account listed in `portal_admins` can read the member list.

## Important
- Never put a Supabase service-role key in this frontend or in Vercel `VITE_` variables.
- The leadership portrait is a placeholder. Replace it only with an approved image file; this starter does not fetch or identify anyone's photograph.
- Test registration and admin access after configuring Supabase.
