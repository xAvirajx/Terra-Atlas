# Earthy Design System & Anti-Slop Rules

- Reference `DESIGN.md` and `src/styles/tokens.css` semantic CSS custom properties (`--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--border-hairline`, `--border-strong`, `--ink-primary`, `--ink-secondary`, `--ink-muted`, `--accent-rust`, `--accent-rust-hover`, `--on-accent`, `--accent-green`, `--accent-green-soft`, `--accent-wood`, `--accent-ochre`, `--accent-ochre-soft`) exclusively.
- NEVER use `Inter`, `Plus Jakarta Sans` (`L-007`), `Roboto`, pure `#000000` / `#FFFFFF`, purple/violet/cyan gradients, neon dark glows, nested cards inside cards, or side-tab accent borders.
- NEVER use em-dashes (`—`) in UI copy; use crisp, concise punctuation (periods, colons, middle dots `·`).
- Every form input must have a persistent visible `<label>` (never placeholder-only).
- Never clamp or coerce empty controlled numeric inputs inside `onChange` (`L-010`); allow partial/empty typing drafts and validate on `onBlur` or submit.
- Use `Bricolage Grotesque` for headings, `DM Sans` for UI/body, and `IBM Plex Mono` (`font-variant-numeric: tabular-nums`) for all numeric telemetry.
- Smoothly transition `background-color`, `color`, and `border-color` on Light/Dark theme toggles (`L-011`) and always honor `@media (prefers-reduced-motion: reduce)`.
