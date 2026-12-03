# S4BMW Membership Portal starter

## Included
- Public member registration connected to the existing `public.members` table.
- Supabase email/password admin login.
- Admin member list, delete action, and CSV export.
- APC-colour banner and a placeholder for Baba Wali's portrait.

## Before deployment
1. Rename `.env.example` to `.env` and add your Supabase **publishable** key.
2. Keep the Supabase Project URL as shown in the file.
3. Add Baba Wali's approved photo as `public/baba-wali.jpg` and update the portrait area in `src/App.jsx` to use it.
4. Confirm your database RLS policies allow public INSERT only, and admin-only SELECT/UPDATE/DELETE. Do not place a service-role key in this app.
5. Install Node.js, then run `npm install` and `npm run dev`.

## Deploy
Deploy the project to a static host such as Vercel or Netlify. Set environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

The public registration URL will exist only after deployment. This starter has not been deployed and is not yet a live portal.
