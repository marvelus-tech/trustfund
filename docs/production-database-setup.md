# Production database (Neon via Vercel)

Trust Fund uses **Postgres** (`DATABASE_URL`) for SIWS sessions, studies, and submissions.

## One-click provision (team marketplace)

Neon is already installed on the team (`icfg_ft5yRJeMVWemhEfGPlz2fKbk`, Free plan).

1. Open [Trust Fund → Storage](https://vercel.com/marvelus-projects-436fa53a/trustfund/stores).
2. **Create** → **Neon** → name `trustfund` (or `trustfund-production`).
3. **Region:** Sydney (`syd1`).
4. **Managed Better Auth:** **Off** (wallet SIWS only).
5. Connect to project **trustfund**, environments **Production** and **Preview**.

Vercel injects a pooled `DATABASE_URL` (and related Neon vars). No manual paste unless you use an external Postgres.

## After `DATABASE_URL` exists

From a machine that can read production env (Vercel CI, local `vercel env pull`, or Cloud Agent with env access):

```bash
npx prisma db push
npm run db:seed
```

`prisma db push` also creates the `waitlist_leads` table used by the pre-launch segmented waitlist (`POST /api/waitlist`).

Or on production after deploy (token is in Vercel env, not in git):

```bash
curl -X POST "https://trustfund-wine.vercel.app/api/admin/seed-demo-studies" \
  -H "Authorization: Bearer <SEED_DEMO_TOKEN from Vercel>"
```

Demo seed is idempotent (skips existing study titles).

## CLI alternative (non-interactive)

```bash
vercel link --project trustfund --scope marvelus-projects-436fa53a
vercel integration add neon --name trustfund --billing-plan free_v3 \
  -e production -e preview --meta region=syd1 --meta auth=false --yes
vercel integration resource connect trustfund trustfund -e production -e preview --yes
```