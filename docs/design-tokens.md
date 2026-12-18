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