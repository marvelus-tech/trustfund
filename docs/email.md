# Waitlist email (AgentMail)

nTrust sends a one-time confirmation email when someone joins the waitlist for the first time (`POST /api/waitlist`, new row only). Delivery uses the [AgentMail](https://agentmail.to) REST API from `src/lib/email/deliver.ts`.

## Environment variables

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `AGENTMAIL_API_KEY` | Yes (production) | AgentMail API key (`Authorization: Bearer …`). When missing, sign-up still succeeds and the server logs a warning. |
| `AGENTMAIL_INBOX_ID` | No | Sending inbox (AgentMail inbox id, usually the inbox email). Default: `marvelus@agentmail.to`. |
| `EMAIL_REPLY_TO` | No | Reply-to address on outbound mail. Default: `hello@ntrust.ing`. |

Add these in Vercel for Production and Preview when you want emails enabled. Never commit the API key.

## Setup

1. Create or reuse an AgentMail inbox (for example `marvelus@agentmail.to`) in the AgentMail dashboard.
2. Create an API key with permission to send from that inbox.
3. Set `AGENTMAIL_API_KEY`, and optionally `AGENTMAIL_INBOX_ID` / `EMAIL_REPLY_TO`, in Vercel.
4. Deploy. New waitlist sign-ups receive the tester or brand template.

### Custom domain later (ntrust.ing)

You can verify `ntrust.ing` in AgentMail and send from addresses on that domain later. That is mostly an AgentMail domain setup plus updating `AGENTMAIL_INBOX_ID` or the inbox address in AgentMail. No Resend or separate transactional DNS setup is required for the default AgentMail inbox.

## API shape

The app calls:

`POST https://api.agentmail.to/v0/inboxes/{inbox_id}/messages/send`

with JSON `{ to, subject, text, html, reply_to }`. See [AgentMail send message docs](https://docs.agentmail.to/api-reference/inboxes/messages/send).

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

The waitlist is stored in Postgres (Neon) through `src/lib/waitlist-persist.ts`. It is not connected to Formspree. An optional `WAITLIST_WEBHOOK_URL` can mirror sign-ups to another system, but email is sent only from this app via AgentMail.