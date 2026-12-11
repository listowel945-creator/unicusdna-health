# unicusdna-health

UnicusDNA: a digital health education platform for Ghana and Africa, with clear, reviewed articles, videos, myth busters and medication safety information.

## Status

**Stage 2: homepage and page layouts.** All content is sample text, **awaiting clinical review**, and lives in `src/content/`. Stage 3 connects Sanity Studio, so content can be edited without code.

## Tech

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4 with brand tokens in `src/app/globals.css`
- Fonts: Plus Jakarta Sans, Source Serif 4, JetBrains Mono (self-hosted via `next/font`)
- Planned: Sanity (CMS), Supabase (comments, questions, bookmarks), Vercel (hosting)

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build check
npm run lint
```

## Structure

```
src/
  app/          pages (home, articles, videos, topics, medicines, myths, ask, about, contact, search, saved, legal)
  components/   shared UI (header, footer, cards, review box, share bar, forms)
  content/      sample content + types (mirror the future Sanity schemas)
  lib/          site settings, static search
```

## Brand colour rules (WCAG AA)

| Token | Hex | Use |
|---|---|---|
| `ink` | #0B1026 | Header, hero, footer, video band |
| `helix` | #7C3AED | Buttons (white text), links on light backgrounds |
| `pulse` | #22D3EE | Highlights on `ink` only; never text on white |
| `cloud` | #F8FAFC | Reading areas |
| `glow` | #F59E0B | Calls to action with `ink` text |

## Safety rules for content

Every clinical page shows its author, its clinical reviewer, the review date and its references. Content without a named reviewer displays "Awaiting clinical review". The site is set to `noindex` until launch.
