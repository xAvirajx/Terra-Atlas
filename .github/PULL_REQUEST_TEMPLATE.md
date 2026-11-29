## Summary

<!-- Concise summary of what changed and why. -->

## Related Issue

<!-- Link issue if applicable, e.g., Closes #12 -->

## Verification Checklist

- [ ] `npm run lint` (`tsc --noEmit`) passes with 0 errors
- [ ] `npm test` (`vitest run`) passes all unit tests
- [ ] `npm run build` (`tsc -b && vite build`) completes cleanly
- [ ] `npm run audit:slop` (`npx impeccable detect src/`) exits with code 0
- [ ] Visually verified in **Light Mode** (*Travertine & Terracotta*) and **Dark Mode** (*Volcanic Basalt & Ochre*) across Desktop (`1440px`) and Mobile (`390px`)

## Architectural & Guardrail Checks (`LESSONS.md` / `AGENTS.md`)

- [ ] **L-001 (Anti-Jitter Hit-Testing):** Immobile transparent hit-test layer + ~200ms hover-intent hysteresis remain decoupled from animated SVG cutouts
- [ ] **L-002 (SVG Transform Origin):** Canonical viewBox coordinate normalization and `transform-box: fill-box; transform-origin: center;` preserved
- [ ] **L-003 (Touch & Keyboard Ergonomics):** Mouse-only hover gating, explicit Separate/Assemble toggle, and `Tab`/`Enter`/`Escape` navigation intact
- [ ] **L-004 (Canonical SI Units):** Internal weights persisted in `kg` and heights in `cm`; conversions occur strictly at display/input boundaries
- [ ] **L-005 (Strict Design Compliance):** Uses `DESIGN.md` semantic CSS tokens only (zero Inter, zero `#000000`/`#FFFFFF`, zero purple/cyan gradients, zero em-dashes in UI copy, persistent visible `<label>` on all inputs)
- [ ] **L-006 (Parametric Physique Rig):** Matched-point closed SVG contour topology preserved across Week 0 to Week 24 states
- [ ] **Zero Hallucination:** Exercises come strictly from bundled `free-exercise-db`; physiology claims cite peer-reviewed sources
- [ ] Updated `IMPLEMENTATIONPROGRESS.md` and `LESSONS.md` (if a bug or architectural guardrail was added)
