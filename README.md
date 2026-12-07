# MANIT Civil Portal (starter)

Next.js 16 + Tailwind + Supabase (Auth with Google, Postgres with RLS, private Storage).

## Run
1. `npm install`
2. Copy `.env.local.example` to `.env.local` and fill the 3 values
   (or keep the `.env.local` you already made from Supabase's Connect panel and just add `SUPABASE_SERVICE_ROLE_KEY`).
3. `npm run dev` then open http://localhost:3000

## Pages
- `/login` Google sign-in
- `/` semesters and subjects
- `/subjects/[id]` approved resources by type, download + report
- `/upload` upload (goes to Storage `resources/<user_id>/<uuid>.ext`, row saved as `pending`)
- `/admin` moderators: preview, approve/reject, see reports
- `/api/download/[id]` permission check, then a 60 s signed URL (service-role key, server only)

## Make yourself admin (once, after your first login)
```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'YOUR_EMAIL');
```

Note: Next.js 16 calls middleware "proxy", so the session/redirect logic lives in `proxy.ts`.
