# Waitlist email (Resend)

nTrust sends a one-time confirmation email when someone joins the waitlist for the first time (`POST /api/waitlist`, new row only). Delivery uses [Resend](https://resend.com) via the `resend` npm package.

## Environment variables

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `RESEND_API_KEY` | Yes (production) | Resend API key. When missing, sign-up still succeeds and the server logs a warning. |
| `EMAIL_FROM` | No | Default: `nTrust <hello@ntrust.ing>`. Must match a verified sender domain in Resend. |
| `EMAIL_REPLY_TO` | No | Optional reply-to address (for example a founder inbox). |

Add these in Vercel for Production and Preview when you want emails enabled.

## Resend domain setup for ntrust.ing

1. In Resend, add and verify the domain `ntrust.ing`.
2. Add the DNS records Resend shows for the domain:

### SPF (TXT on the root or mail subdomain)

Resend provides a TXT record so receiving servers can authorize Resend to send for your domain. Publish exactly what the Resend dashboard lists (commonly includes `include:amazonses.com` or Resend's current include host).

### DKIM (CNAME records)

Resend issues one or more CNAME records for DKIM signing. Create each CNAME as shown in the dashboard and wait until Resend marks the domain verified.

### DMARC (recommended)

Add a TXT record at `_dmarc.ntrust.ing`, for example:

```text
v=DMARC1; p=none; rua=mailto:dmarc@ntrust.ing; adkim=s; aspf=s
```

Start with `p=none` while monitoring aggregate reports, then move to `quarantine` or `reject` when SPF and DKIM pass consistently.

3. Set `EMAIL_FROM` to an address on the verified domain (default `hello@ntrust.ing`).
4. Store `RESEND_API_KEY` in Vercel environment variables (never commit it).

## Unsubscribe

Waitlist messages include a link to `GET /api/waitlist/unsubscribe?token=...`, which sets `email_unsubscribed_at` on the lead. Tokens are created when the lead row is first inserted.

## Local preview

With `npm run dev` (non-production only):

- Tester template: `http://localhost:3000/api/dev/email-preview?variant=tester`
- Brand template: `http://localhost:3000/api/dev/email-preview?variant=brand`

Or render static HTML files:

```bash
npm run email:render-preview
```

Outputs under `tmp/email-preview/`.

## Not Formspree

The waitlist is stored in Postgres (Neon) through `src/lib/waitlist-persist.ts`. It is not connected to Formspree. An optional `WAITLIST_WEBHOOK_URL` can mirror sign-ups to another system, but email is sent only from this app via Resend.