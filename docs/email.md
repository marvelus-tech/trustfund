# Waitlist email (Resend)

nTrust sends a one-time confirmation email when someone joins the waitlist for the first time (`POST /api/waitlist`, new row only). Delivery uses [Resend](https://resend.com) via the `resend` npm package (`src/lib/email/deliver.ts`).

Outbound mail uses `nTrust <hello@ntrust.ing>` with **Reply-To** `hello@ntrust.ing`. Namecheap email forwarding can keep delivering that inbox to Gmail; Resend only sends transactional mail.

## Environment variables (Vercel)

| Variable | Required | Default | Description |
| -------- | -------- | ------- | ----------- |
| `RESEND_API_KEY` | Yes (production) | — | Resend API key. When missing, sign-up still succeeds and the server logs a warning. |
| `EMAIL_FROM` | No | `nTrust <hello@ntrust.ing>` | Must match a verified sender domain in Resend. |
| `EMAIL_REPLY_TO` | No | `hello@ntrust.ing` | Reply-to address (forwarded to founder Gmail via Namecheap). |

Never commit `RESEND_API_KEY`.

## Resend setup

1. In [Resend](https://resend.com/domains), add and verify **ntrust.ing** (or the subdomain Resend recommends when you add the domain).
2. Copy the API key into Vercel **Production** and **Preview**.
3. Deploy. Only **new** waitlist rows trigger email (via `after()`); failures never block sign-up.

## Namecheap BasicDNS (ntrust.ing)

Use **Domain List → Manage → Advanced DNS** (BasicDNS host records). Copy exact values from the Resend domain page; the shapes below match [Resend’s Namecheap guide](https://resend.com/docs/knowledge-base/namecheap).

### Keep existing forwarding (do not remove)

- **MX** on `@` pointing at Namecheap **eforward** / forwarding hosts (so `hello@ntrust.ing` still forwards to Gmail).
- Any existing **TXT SPF** on `@` used only for forwarding.

Resend’s outbound setup usually lives on the **`send`** host, not `@`, so it should not replace your forward MX records.

### Add Resend records (from the Resend dashboard)

When Resend shows `send.ntrust.ing`, enter host **`send`** only in Namecheap (omit `.ntrust.ing`).

| Purpose | Type | Host (Namecheap) | Notes |
| ------- | ---- | ---------------- | ----- |
| Return path / sending MX | MX | `send` | Value and priority from Resend (e.g. `feedback-smtp…amazonses.com`, priority 10). |
| SPF for Resend sends | TXT | `send` | e.g. `v=spf1 include:amazonses.com ~all` (use Resend’s exact string). |
| DKIM | TXT | `resend._domainkey` | Long `p=…` value from Resend. |

If Resend lists DKIM or MX under a subdomain, use that host label (e.g. `resend._domainkey.send` if shown).

### Root `@` SPF (only if needed)

Resend normally does **not** require SPF on `@` when sending through **`send`**. If you already have a root TXT for forwarders and Resend ever asks for SPF on `@`, merge into **one** TXT record (for example both `include:spf.efwd.registrar-servers.com` and `include:amazonses.com` in a single `v=spf1 … ~all`). Do not delete the forward MX records.

### DMARC (recommended after SPF/DKIM pass)

Add TXT on host **`_dmarc`**:

```text
v=DMARC1; p=none; rua=mailto:hello@ntrust.ing; adkim=s; aspf=s
```

Start with `p=none`, monitor, then tighten when aligned mail is stable.

Click **Verify DNS Records** in Resend after saving Namecheap changes (propagation can take up to 72 hours, often minutes).

## Unsubscribe

Waitlist messages link to `GET /api/waitlist/unsubscribe?token=...`, which sets `email_unsubscribed_at`. Tokens are created on first insert.

## Local preview

Non-production only:

- Tester: `http://localhost:3000/api/dev/email-preview?variant=tester`
- Brand: `http://localhost:3000/api/dev/email-preview?variant=brand`
- Static files: `npm run email:render-preview` → `tmp/email-preview/`

## Not Formspree

Leads live in Neon via `src/lib/waitlist-persist.ts`. Optional `WAITLIST_WEBHOOK_URL` mirrors JSON elsewhere. Email is sent only through Resend from this app.