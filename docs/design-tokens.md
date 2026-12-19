# Trust Fund light design tokens (UX Phase 1)

Marketing and app surfaces read these CSS variables from `src/app/globals.css`.

| Token | Value | Role |
|-------|-------|------|
| `--tf-bg` | `#FFFFFF` | Canvas |
| `--tf-subtle` | `#F7F8FA` | Section bands |
| `--tf-grouped` | `#F4F5F7` | Inset panels, code chips |
| `--tf-border` | `#E6E8EC` | Default borders |
| `--tf-border-strong` | `#D4D7DC` | Secondary buttons |
| `--tf-text` | `#0F1419` | Primary text |
| `--tf-muted` | `#6B727B` | Secondary text |
| `--tf-tertiary` | `#8B929B` | Footer links |
| `--tf-accent` / `--tf-link` | `#2775CA` | USDC blue CTA and links |
| `--tf-success` | `#007E26` | Positive states |
| `--tf-danger` | `#C41E3A` | Errors |
| `--tf-badge` | `#0D9B6A` | Solana lane badge (sparingly) |

Tailwind: `tf-*` color keys map in `tailwind.config.ts`.

## Motion (UX Phase 5)

Personality: Jakub polish on marketing, Emil restraint on app tables.

| Token | Value | Role |
|-------|-------|------|
| Enter easing | `cubic-bezier(0.22, 1, 0.36, 1)` | Hero and section fade |
| Hero duration | 500ms | `.landing-reveal` |
| Section duration | 480ms | `.tf-reveal-in` (IntersectionObserver) |
| Vault pulse | 5.5s sine-ish opacity | Decorative; off under `prefers-reduced-motion` |

No odometer until an indexed on-chain aggregate exists. Reduced-motion users skip enter transforms (rules live in `@media (prefers-reduced-motion: no-preference)`).