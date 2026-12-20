@AGENTS.md

# Project rules

## Admin email in SQL and setup files
- The site admin email is **sarfolord8@gmail.com** (the Supabase admin login; not the Claude account email).
- Every SQL or setup file given to the person must already contain this email wherever one is needed. No placeholders such as `you@example.com`: the file must run as-is when pasted into Supabase → SQL Editor.
- Before using a different email, or whenever unsure which email to use, ask the person to confirm it first.

## Do browser steps for the person
- When a next step can be done in the person's browser through their Claude extension (Claude in Chrome), Claude does it directly instead of handing over instructions: Supabase SQL Editor, Vercel settings and redeploys, Sanity settings, the site's /admin.
- Ask the person only for what they must do themselves: signing in, pasting or typing secrets (passwords, API keys, tokens), scanning QR codes or entering 2FA codes, and approving permission prompts. Say exactly which tab and what to click.
- Before anything irreversible that the person hasn't already asked for (deleting data, deleting keys, publishing), confirm with them first.

## Secrets
- Never commit `.env` files or keys. Secret keys stay server-side only.
- Keeping the repo private is enforced by the hook in `.claude/hooks/keep-repo-private.mjs`; do not edit or bypass it without the owner's yes.

## Supabase: right project only
- The health site's database is **mwmsejyckplaqkkbzbqu** ("sarfolord8@gmail.com's Project").
- **Never run site SQL on "milord-chemist" (piapwbdgjqretpfnljyf)**. That is the pharmacy sales system. Check the project ref in the dashboard URL before every SQL run.
- The Supabase connector only sees milord-chemist, so do site SQL through the dashboard in the browser.

## Release order
1. Merge the PR, then 2. wait for the Vercel deploy to go green, then 3. run any new SQL migration, then 4. check the live site.
- Number migrations in sequence in `supabase/migrations/` (the next one is `0007_...`). Never reuse a number.
- Put a copy of every SQL file the person must run in project files, ready to paste.

## Next.js 16
- Read `node_modules/next/dist/docs/` before writing Next.js code (see AGENTS.md). `cacheComponents` is on.

## Brand and contrast
- Palette: navy #0B1026, violet #7C3AED, cyan #22D3EE, soft white #F8FAFC, amber #F59E0B.
- No violet text on navy and no cyan text on white. Use navy text on amber.
- Dark mode: use the existing colour classes (`bg-white`, `text-slate-*`, `text-helix`) so the `.dark` remap in `globals.css` covers them. Text on amber buttons needs `bg-glow`. Admin and /studio stay light.

## Videos
- The Sanity `youtubeUrl` field must hold a **single video or Shorts link**, never the channel link (@drunicusdna). A channel link shows "Coming soon".

## Clinical content
- Every health page cites current guidelines (for example NICE, WHO, Ghana STG) and says "educational only, not medical advice".
- The owner reviews all clinical content before it is published. Practice notes must be anonymised.

## Domain
- Use **https://unicusdna-health.vercel.app** until unicusdna.health is bought. Never buy the domain without the owner's yes.
- When a custom domain is added, also add it as a Sanity CORS origin (with credentials) and update `NEXT_PUBLIC_SITE_URL`.

## Automatic code review
- `.github/workflows/claude-code-review.yml` reviews every non-draft PR with Claude, using the repo secret `CLAUDE_CODE_OAUTH_TOKEN` (the owner's subscription token). Never print or commit that token.

## Spending
- Quote the cost and get a yes before spending credits or money (vidIQ, Canva, Anthropic API, domains).

## Scheduled tasks
- Five daily scheduled tasks depend on this project: "UnicusDNA – Daily Short script", "Security & site check", "Content ideas", "Status & neuroscience brief", "Drive backup".
- When code, CLAUDE.md, skills, hooks or prompts change, tell the owner which of these tasks may need the same change (the hook `.claude/hooks/scheduled-tasks-reminder.mjs` prompts this). Don't edit the tasks without their yes. If tasks are added or renamed, update the list here and in the hook.
