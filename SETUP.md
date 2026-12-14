# Setting up the content editor and database

This takes about 30 minutes, once. You need two free accounts, and then you paste their keys into Vercel. No coding is needed.

Until you finish these steps, the site keeps working and shows the bundled sample content.

---

## Part A: Sanity (the content editor), about 10 minutes

1. Go to **sanity.io** and sign up with GitHub or Google.
2. Create a new project:
   - Name it **unicusdna**.
   - Use the dataset **production**, with **Public** visibility. Only published content is ever public.
   - If Sanity offers to install a template or run a command, skip it. The editor is already built into your site.
3. Open the project at **sanity.io/manage** and copy the **Project ID**. It's a short code such as `ab12cd34`.
4. Go to **API → CORS origins → Add CORS origin**:
   - Add `https://unicusdna-health.vercel.app` and tick **Allow credentials**. Use your own Vercel address if it's different.
   - Add `http://localhost:3000` as well if you ever run the site on your computer.
5. Go to **API → Tokens → Add API token**. Name it `starter-import` and give it **Editor** permissions, then copy the token. You only need it once, in Part D.

## Part B: Supabase (the database and admin login), about 10 minutes

1. Go to **supabase.com** and sign up.
2. Create a **New project**:
   - Name it **unicusdna**.
   - Choose a strong database password and save it in a password manager.
   - For the region, choose **West EU (London)** or the nearest one to Ghana.
3. When the project is ready, open **SQL Editor → New query**:
   - Paste the whole contents of `supabase/migrations/0001_init.sql` from this repo, then click **Run**.
   - The admin email (`sarfolord8@gmail.com`) is already filled in on the last line.
4. Go to **Authentication → Users → Add user → Create new user**:
   - Use the same email and a strong password, and tick **Auto confirm user**.
5. Go to **Project Settings → API** (or **Data API**) and copy:
   - the **Project URL**, which looks like `https://xxxx.supabase.co`
   - the **Publishable key** (`sb_publishable_…`). On older projects it's called the **anon public key**.

   Never copy the `service_role` or secret key anywhere.

## Part C: Add the keys to Vercel, about 5 minutes

In Vercel, open your project and go to **Settings → Environment Variables**. Add each of these for **all environments**:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Project ID from A3 |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` |
| `SANITY_API_WRITE_TOKEN` | Token from A5 (temporary) |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL from B5 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key from B5 |
| `NEXT_PUBLIC_SITE_URL` | Your Vercel address, e.g. `https://unicusdna-health.vercel.app` |

Then go to **Deployments**, click **⋯** on the latest deployment, and choose **Redeploy**.

## Part D: First sign-in

1. Open `your-site/admin` and sign in with the email and password from B4.
2. Click **Import starter content**. This copies the sample articles, myths and medicine guides into the editor.
3. Click **Open content editor** (`/studio`) and sign in with your Sanity account.
4. In Vercel, **delete `SANITY_API_WRITE_TOKEN`** and redeploy. You won't need it again.

## Publishing day to day

- **Write or edit** in `/studio` and press **Publish**. With the webhook below, the site updates within seconds. Press **View on site** (next to Publish) to open the live page. If something hasn't appeared, press **Refresh site now** on `/admin`.
- **Schedule** a post by setting its **Publish date** in the future. It appears automatically after that time.
- **Feature** an article on the homepage by switching **Feature on homepage** on.
- **Clinical sign-off:** in **Review & sources**, choose a reviewer, a review date and at least one reference. Publishing is blocked until these are filled in. You can sign off only as a person marked **Can sign off clinical content** under *Authors & reviewers*, so open your own profile first and complete it (name, MPharm, GPhC number).
- **Questions, comments and messages** are handled at `/admin`.

## Optional: instant updates when you publish

1. In Vercel, add `SANITY_REVALIDATE_SECRET` with any long random text, then redeploy.
2. In **sanity.io/manage → API → Webhooks → Create webhook**:
   - **URL:** `https://unicusdna-health.vercel.app/api/revalidate` (change to the custom domain in Stage 6)
   - **Dataset:** production
   - **Trigger on:** Create, Update, Delete
   - **HTTP method:** POST
   - **Secret:** the same text as in step 1

## Stage 5: security (do these once)

1. **Run the security update.** In Supabase → **SQL Editor → New query**, paste the whole of `supabase/migrations/0002_security.sql` and click **Run**. It makes the database insist on your authenticator code, hides commenters' emails from the website's API, and caps how fast each form can be filled in. Safe to run more than once.
2. **Turn off public sign-ups.** In Supabase → **Authentication → Sign In / Providers**, switch **Allow new users to sign up** off. Only you need an account; this stops strangers creating one.
3. **Delete old setup keys.** In Vercel → **Settings → Environment Variables**, delete `SUPABASE_DB_URL`, `SUPABASE_DB_PASSWORD` and `ADMIN_EMAIL` if they are still there, then redeploy. The one-off setup page they powered has been removed.
4. **Switch on two-step sign-in.** Sign in at `/admin`, open **Security**, press **Set up authenticator app**, scan the QR code with Google Authenticator, Microsoft Authenticator or 1Password, and type the 6-digit code. From then on, sign-in asks for a code after your password.
   - **Lost your phone?** In Supabase → **Authentication → Users**, open your user, remove the authenticator factor, then sign in with your password and set it up again.

## Stage 4: engagement features

- **Comments**: readers post under each article. Nothing appears until you approve it in **/admin → Comments**.
- **Newsletter**: sign-ups from the footer and homepage land in **/admin → Subscribers**. Use **Download CSV** to import them into Brevo or MailerLite when you start sending.
- **Analytics**: in Vercel, open the project → **Analytics** tab → **Enable** (free on the Hobby plan). Visitor counts appear there within a few minutes. No cookies are used.
- **Search engines**: the site stays hidden from Google until launch. At Stage 6 add `ALLOW_INDEXING` = `true` in Vercel and redeploy.
