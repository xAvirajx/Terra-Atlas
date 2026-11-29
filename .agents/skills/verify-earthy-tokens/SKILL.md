---
name: verify-earthy-tokens
description: Checks DESIGN.md CSS tokens, typography stack, and Impeccable 62-rule anti-slop detection across src/.
---
# Verify Earthy Tokens

1. Run `npx impeccable detect src/` and confirm exit code `0`.
2. Confirm `src/styles/tokens.css` uses the exact WCAG-verified Travertine & Terracotta (Light) and Volcanic Basalt & Ochre (Dark) palette from `DESIGN.md`.
3. Verify zero `Inter` font references, zero purple/cyan gradients, zero em-dashes in UI copy, and zero placeholder-only inputs.
