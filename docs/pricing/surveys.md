# nTrust survey pricing model

Owner-approved plan for Forms (surveys). **Launch:** Monday 18 January 2027, 8:00 AM US Eastern (`2027-01-18T13:00:00.000Z` UTC), driven by `NEXT_PUBLIC_LAUNCH_AT` and the same countdown as the marketing site (`src/lib/launch.ts`, `PreLaunchCountdown`). Public dates are formatted in `America/New_York`.

## Product rules

### Before launch

- All surveys remain **free**, including unlimited own-audience responses (current behavior).
- No response caps enforced.

### Founding accounts

- **Definition:** wallet accounts created **before** the launch instant (or while survey pricing is not yet enforced).
- Stored as `users.is_founding` (permanent) and `users.founding_at`.
- **Perk (default):** first **panel** survey receives **10** funded panel responses at no USDC cost (`FOUNDING_FREE_PANEL_RESPONSES`). Flagged in brand reports and settlement (phase 2).
- **Own-audience cap after launch:** **250** responses per survey (`FOUNDING_OWN_AUDIENCE_RESPONSE_CAP`) vs **100** for non-founding (`FREE_OWN_AUDIENCE_RESPONSE_CAP`).

### After launch: own-audience (free tier)

- **Who:** `forms.survey_tier = OWN_AUDIENCE` and `forms.kind = STANDALONE` (share link with your audience).
- **Price:** $0.
- **Limits:** complete-response cap per survey (founding vs default above).
- **Branding:** nTrust footer on thank-you via `showViralCtaForForm` and `BlockRenderer` ("Create your own survey on nTrust"). Cannot disable on free tier post-launch (enforcement in publish API, phase 1.1).
- **At cap:** block new `start` / `submit` / agent submit; set `forms.response_cap_reached_at`; show respondent-friendly copy; dashboard **Response cap reached** with link to study planner / panel path.

### After launch: panel (paid)

- **Who:** `forms.survey_tier = PANEL`.
- Creator funds a USDC pool: `(reward per response × response count) + 20% buyer-side fee` (`SURVEY_PANEL_PLATFORM_FEE_BPS` = 2000). Fee is on the buyer side only; **never** show fee or side-by-side tester vs brand prices in public UI.
- Testers receive **100%** of listed reward (smaller than full studies; default hint `PANEL_REWARD_USDC_DEFAULT` = 0.5 USDC).
- **Minimum** panel size default: `PANEL_MIN_RESPONSES` = 5.
- Reuse study vault flow: `POST /api/studies`, `FundStudyPanel`, `POST /api/studies/[id]/confirm-fund`, program `HesUzke1bLkdcYvKKPBFcZd5ThYWLZ1E7ZU2rxNHZuxJ` (devnet). Optional `study_reward` block via `link-study` pattern.
- **Phase 2:** publish gate for `PANEL` without funded study returns 400 until funding UI ships.

## Launch switch

| Signal | Source | Effect |
|--------|--------|--------|
| Countdown target | `NEXT_PUBLIC_LAUNCH_AT` or `DEFAULT_LAUNCH_AT_ISO` | `getLaunchStatus().launched` |
| Marketplace mode | `NEXT_PUBLIC_LAUNCH_MODE=live` | Immediate survey pricing enforcement |
| Helper | `isSurveyPricingEnforced()` in `src/lib/forms/survey-pricing.ts` | Caps + panel publish rules |

Do not hard-code dates outside `launch.ts` / env.

## Data model

### `users`

| Field | Type | Notes |
|-------|------|-------|
| `is_founding` | boolean | Permanent founding flag |
| `founding_at` | timestamp | When founding was granted |

**Migration / backfill:** mark all existing users founding at migration time; new sign-ups after enforcement get `is_founding = false` (`POST /api/auth/verify`).

### `forms`

| Field | Type | Notes |
|-------|------|-------|
| `survey_tier` | `OWN_AUDIENCE` \| `PANEL` | Default `OWN_AUDIENCE` |
| `response_cap_reached_at` | timestamp? | Set when free cap hit |
| `panel_target_responses` | int? | Phase 2 |
| `panel_reward_usdc_per_response` | decimal? | Phase 2 |
| `panel_study_id` | text? | Links funded panel vault (phase 2) |

`kind = STUDY` forms follow study slot limits, not own-audience caps.

### Config constants

`src/lib/forms/survey-pricing-constants.ts` holds all defaults (table above).

## Enforcement points

| Endpoint | Phase 1 behavior |
|----------|------------------|
| `POST /api/forms/public/[slug]/start` | `assertNewResponseAllowed` |
| `POST /api/forms/public/[slug]/progress` (`finalize`) | Gate + `maybeMarkResponseCapReached` |
| `POST /api/forms/agent/[slug]/submit` | Same cap logic |
| `POST /api/forms/[id]/publish` | Block `PANEL` publish when pricing enforced (until funded) |

Partial submissions do not count toward the cap; only `COMPLETE`.

## Panel discovery and payouts (phase 2)

1. Brand creates panel survey, sets reward and N, funds via study/vault.
2. On `FUNDED` → `ACTIVE`, form appears in **tester feed** (reuse study list filters; shorter tasks).
3. Tester completes form; approval triggers payout from vault (existing approve + `verify-payout`).
4. Founding free tier: wallet `founding_panel_credit_remaining` or per-form discount on first panel (TBD implementation).

## Agent / WebMCP surface

| Tool | Path | Phase |
|------|------|-------|
| Descriptor | `GET /f/[slug]/agent.json` | Today |
| Submit | `POST /api/forms/agent/[slug]/submit` | Today (cap-aware) |
| Catalog | `GET /.well-known/mcp.json` | Today |
| Create panel + fund | New MCP tools wrapping study create + confirm-fund + form create | Phase 2 |

Planned tools: `survey_create_own_audience`, `survey_create_panel_quote`, `survey_fund_panel`, `survey_publish`.

## Analytics events

| Event | When |
|-------|------|
| `response_cap_reached` | `form_events` when cap hit |
| `survey_response_blocked` | (phase 1.1) client beacon when start returns `response_cap_reached` |
| `survey_panel_funded` | On confirm-fund for panel study (phase 2) |
| `survey_founding_perk_applied` | First panel checkout with free responses (phase 2) |

## Edge cases

| Risk | Mitigation |
|------|------------|
| Many free surveys to bypass per-survey cap | Cap is **per survey**, not per account; monitor abuse via IP rate limit (`spam.ts`) and future per-owner monthly quota (open question). |
| Bot responses | Existing honeypot + IP limits; human-only and wallet gate for studies; optional Turnstile (open question). |
| Unused panel pool | Refund unused vault balance on close (study cancel pattern, phase 2). |
| Race at cap | Transactional complete count before finalize; `response_cap_reached_at` idempotent. |

## Phased rollout

### Phase 1 (shipped in this PR, safe pre-launch)

- Founding flag + migration backfill
- Config constants
- `isSurveyPricingEnforced` + tests
- Response cap enforcement (inactive until launch)
- Dashboard cap UI + public closed state
- Panel publish hard-block stub

### Phase 2

- Panel create / fund UI and `panel_study_id` wiring
- Tester feed for panel surveys
- Founding free panel responses accounting
- Report annotations for founding perk
- Optional: require viral CTA on free tier at publish

### Phase 3

- Owner monthly quotas, Turnstile, agent-callable fund tools
- Refunds for unused panel pools

## Open questions (defaults chosen)

| Question | Default |
|----------|---------|
| Founding definition | Account created before launch instant |
| Free panel responses | 10 on first panel survey |
| Own-audience caps | 100 / 250 |
| Panel fee | 20% buyer-side, hidden from testers |
| Launch time | Reuse `NEXT_PUBLIC_LAUNCH_AT` (US Eastern documented in `.env.example`) |
| STUDY-linked forms | Exempt from own-audience cap (study slots govern) |

## Related code

- `src/lib/forms/survey-pricing.ts`
- `src/lib/forms/response-cap.ts`
- `src/components/forms/FormSurveyCapBanner.tsx`
- `docs/pricing/surveys.md` (this file)