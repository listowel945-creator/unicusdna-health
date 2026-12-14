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
