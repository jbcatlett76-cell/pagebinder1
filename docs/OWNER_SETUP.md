# PageBinder Owner Setup

## 1. Supabase

Create a new Supabase project and run:

```text
supabase/migrations/001_pagebinder.sql
```

In Authentication:

- enable Email
- require email confirmation for production
- set the Site URL to the final PageBinder domain
- add the local and production redirect URLs
- configure custom SMTP before public launch

After creating your own account, mark it as owner in the SQL editor:

```sql
update public.profiles
set is_owner = true
where email = 'YOUR_EMAIL_ADDRESS';
```

Do not expose the service-role key in browser variables.

## 2. Stripe

Create:

- PageBinder Pro Monthly — $8.99 recurring monthly
- PageBinder Pro Annual — $79.99 recurring annually

Copy both Price IDs into the Cloudflare Worker variables. Enable the Stripe customer portal.

Create a webhook endpoint:

```text
https://YOUR_DOMAIN/api/stripe/webhook
```

Subscribe it to:

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`

Store the webhook signing secret as `STRIPE_WEBHOOK_SECRET`.

## 3. AI providers

PageBinder uses bring-your-own-key AI. Users add their own provider key inside AI Studio. PageBinder does not bundle generated-word credits.

## 4. Owner console

The `/admin` route is visible only to profiles whose `is_owner` field is true when production mode is active. Demo mode intentionally exposes a local preview with sample data.
