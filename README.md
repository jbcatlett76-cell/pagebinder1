# PageBinder 5.0

**Write. Format. Publish.**

PageBinder 5.0 is a polished React 19 publishing suite that combines a free browser-based book formatter with PageBinder Pro Writer, BYOK AI assistance, a coloring-book assembly studio, cloud projects, Stripe subscriptions, and an owner console.

## What works immediately in demo mode

No Supabase or Stripe credentials are needed to run the complete professional preview.

```bash
npm install
npm run dev
```

Open the local Vite address. Demo projects save to browser local storage.

Routes:

- `/` — commercial landing page
- `/features` — feature overview
- `/pricing` — Free and Pro pricing
- `/login` — email account UI and demo access
- `/dashboard` — project dashboard
- `/writer` — chapter-based manuscript Writer
- `/ai` — session-key BYOK AI Studio
- `/coloring` — coloring-book page assembler and PDF export
- `/formatter` — free book formatter
- `/account` — account, billing, and backups
- `/admin` — owner-console preview

## Functional product areas

### Free Formatter

- DOCX, TXT, Markdown, HTML, and RTF import
- automatic chapter detection
- front matter, body, and back matter sections
- rich-text editing and section reordering
- metadata, cover, trim, typography, and themes
- local autosave
- `.pagebinder` project backups
- EPUB 3 generation
- HTML export
- browser print / Save as PDF workflow

### Writer

- projects and chapters
- chapter titles, content, notes, and project notes
- word counts and project goal progress
- automatic local saving
- `.pagebinderwriter` backups and reopening
- manuscript import
- transfer into the Formatter
- Supabase cloud project upsert when production services are configured

### AI Studio

- OpenAI, Anthropic, Google Gemini, and OpenRouter
- editable model names
- continue, rewrite, expand, shorten, improve, and brainstorm modes
- session-only key handling
- optional sessionStorage persistence for the current tab
- connection testing and error reporting
- generated text is always reviewed before use

### Coloring Book Studio

- multipage image upload
- page ordering
- common trim sizes
- margin and fit controls
- page preview
- real multipage PDF export

### Commercial foundation

- Supabase email/password authentication
- owner-scoped project table with Row Level Security
- Stripe monthly and annual Checkout
- Stripe customer billing portal
- HMAC-verified Stripe webhook processing
- subscription status synchronization
- owner-only console guard in production mode
- Cloudflare Worker and static asset deployment

## Verification

```bash
npm run build
npm audit
npx wrangler deploy --dry-run
```

The supplied package was verified with all three checks.

## Production setup

1. Create a Supabase project.
2. Run `supabase/migrations/001_pagebinder.sql` in the Supabase SQL editor.
3. Configure email authentication and production SMTP.
4. Create monthly and annual recurring Stripe prices.
5. Enable the Stripe customer portal.
6. Configure the Worker variables and encrypted secrets listed in `.env.example`.
7. Register `/api/stripe/webhook` as the Stripe webhook endpoint.
8. Set `VITE_DEMO_MODE=false` during the production build and `DEMO_MODE=false` on the Worker.
9. Test signup, confirmation, login, project isolation, checkout, portal access, cancellation, failed payment, and webhook synchronization before accepting live payments.

Detailed beginner-friendly instructions are in `docs/`.

## Important security notes

- Never place a Supabase service-role key or Stripe secret in a `VITE_` variable.
- Service-role, Stripe secret, and webhook secret values belong only in Cloudflare Worker secrets.
- Browser AI keys are intentionally session-based and are excluded from PageBinder project files.
- Users should keep downloaded project backups even when cloud saving is enabled.
- Legal pages, tax settings, refund policy, production email templates, error monitoring, rate limiting, and an independent security review remain owner launch responsibilities.
