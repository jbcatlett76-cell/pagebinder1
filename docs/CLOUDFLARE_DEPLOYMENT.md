# Cloudflare Deployment

PageBinder 5.0 uses a React/Vite frontend and a Cloudflare Worker that serves the built assets and billing API routes.

## Git deployment

Use Node.js 22.

Build command:

```bash
npm install && npm run build
```

Deploy command:

```bash
npx wrangler deploy
```

The Worker configuration is in `wrangler.jsonc`.

## Browser build variables

These values are compiled into the frontend and are safe for browser use:

```text
VITE_DEMO_MODE=false
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_OWNER_EMAIL=YOUR_EMAIL_ADDRESS
```

## Worker variables

```text
DEMO_MODE=false
APP_URL=https://YOUR_DOMAIN
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
STRIPE_PRICE_MONTHLY=price_...
STRIPE_PRICE_ANNUAL=price_...
```

## Encrypted Worker secrets

```bash
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put STRIPE_SECRET_KEY
npx wrangler secret put STRIPE_WEBHOOK_SECRET
```

Never commit secret values.

## Static professional preview

The compiled `dist` folder can also be uploaded to a temporary Cloudflare Pages project as a visual/local-storage demo. Stripe Worker endpoints and real cloud accounts require the full Worker deployment.
