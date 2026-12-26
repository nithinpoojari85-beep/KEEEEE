# Keeeee – A Little Universe of Memories

## Add photos and music
The page works without media and shows decorative photo placeholders. To add
your own, sign in at `/admin`, open **Photos & Music**, and upload your files.
This requires Supabase to be configured and the setup SQL to have been run.
Uploaded files are public to anyone who can access the site; only share media
you are comfortable making public.

## Edit questions
src/config/questions.ts

## Supabase
1. Create a free project at supabase.com.
2. Authentication > Users > Add user (your email and a strong password). Turn off new user sign-ups.
3. Replace the owner UID in every owner policy in `supabase/setup.sql` with
   that user's UID, then run the file in the SQL Editor.
4. Copy .env.example to .env and add the Project URL and anon (publishable) key. Never use the service_role key.

## Run (Node 18+)
npm install
npm run dev
Site: http://localhost:5173  Dashboard: http://localhost:5173/admin (local answers only unless Supabase is configured)

## Deploy
Push the project to GitHub, import it in Vercel, add `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` as Vercel environment variables, then deploy. The
included `vercel.json` routes `/admin` to the app. Never commit `.env` or use
the Supabase `service_role` key in the browser app.

## Test before sharing
After deployment, sign in at `/admin`, upload your media, save changes, send a
test response from a different device, confirm it appears in the dashboard,
then export and delete the test response. Clear browser site data to start
again.

The owner dashboard's **Account** tab lets the signed-in owner request an email
change or set a new password. Supabase may require email confirmation.

## Important privacy note
Without Supabase, answers are stored only in the browser/device where they are entered. The /admin page can read local answers only in that same browser. To receive answers from another device, configure Supabase using the steps above and test the owner login and database policies before sharing the site.
