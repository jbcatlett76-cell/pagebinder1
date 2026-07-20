# PageBinder Launch Checklist

## Brand and business

- [ ] Connect the final domain
- [ ] Complete trademark and business-name review
- [ ] Add Privacy, Terms, Acceptable Use, Refund, and Support pages
- [ ] Decide sales-tax handling with Stripe
- [ ] Publish a support email address

## Supabase

- [ ] Run the migration
- [ ] Require email confirmation
- [ ] Configure custom SMTP
- [ ] Mark only the owner profile as `is_owner=true`
- [ ] Test Row Level Security with two different accounts
- [ ] Confirm one account cannot read or change another account's projects
- [ ] Enable database backups

## Stripe

- [ ] Create $8.99 monthly price
- [ ] Create $79.99 annual price
- [ ] Enable customer portal
- [ ] Add and verify the signed webhook endpoint
- [ ] Test monthly Checkout
- [ ] Test annual Checkout
- [ ] Test cancellation at period end
- [ ] Test failed renewal and recovery
- [ ] Test portal access

## Product

- [ ] Test DOCX, TXT, Markdown, HTML, and RTF import
- [ ] Validate sample EPUBs with EPUBCheck
- [ ] Test EPUBs in Kindle Previewer, Apple Books, and Kobo
- [ ] Order print proofs before promising printer-ready compatibility
- [ ] Test long manuscripts and large image sets
- [ ] Test current Chrome, Edge, Firefox, and Safari
- [ ] Test phone and tablet layouts
- [ ] Test local and cloud backups

## Security and operations

- [ ] Add API rate limiting
- [ ] Add production error monitoring without manuscript text
- [ ] Add abuse protections
- [ ] Review Content Security Policy
- [ ] Complete an independent security review
- [ ] Document data deletion and support procedures
