# Trust Fund money map (locked 20 Dec 2026)

## Asset

- Plain USDC on Solana only.

## Buyer-side platform fee

- **List:** 2000 bps (20%) on top of each tester payout at approve time.
- **Testers keep 100%** of the payout shown on the study card.
- **Example:** $25 to tester + $5 fee = **$30** total debit from the study vault per approved session.
- **Packs (marketing):** $199 / 5 testers, $349 / 10 testers.
- **Founding-10:** first 10 Solana teams get **10%** buyer-side fee vs 20% list (promo; productize separately).

## Vault funding

- Required deposit per study = `slots × (tester_payout + buyer_side_fee)`.
- Env default: `PLATFORM_FEE_BPS=2000`.
- No separate “fee on deposit”; the deposit is budget math (payout + fee reserve).

## Approve payout (on-chain)

- Instruction `approve_payout(tester_payout_amount, platform_fee_bps)`:
  - Transfers **full** `tester_payout_amount` to tester ATA.
  - Transfers `tester_payout × bps / 10_000` to platform fee vault.
  - Event `gross_amount` = total vault debit (tester + fee).

**Redeploy required:** devnet/mainnet program must match this semantics. Older builds treated the first argument as gross and deducted fee from the tester.

## Refunds

- Rejected or unfilled slots: unused USDC returns to the brand, including unspent fee allocation.
- **Zero platform fee on refund.**

## App reconciliation

- Postgres `Payment` rows: HOLD (tester payout intent), PAYOUT (tester), FEE (platform).
- Server verifies chain tx with buyer-side debit math (`verify-payout.ts`).

## Vercel

- Set `PLATFORM_FEE_BPS` to **`2000`** on Production and Preview if still `500`.