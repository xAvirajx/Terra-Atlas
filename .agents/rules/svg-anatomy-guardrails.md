---
trigger: glob
glob: "src/components/anatomy/**,src/core/anatomy/**,src/components/physique/**,src/core/physique/**"
---
# Non-Jitter SVG & Parametric Morph Guardrails

- Keep an immobile full-body hover-intent envelope (spanning head-to-toe plus exploded spread radius, with `~200–220ms` exit hysteresis) decoupled from animated visual muscle cutouts (`L-001`, `L-008`).
- Ensure every `part.id` + side group uses unique React keys across all four views (`male`/`female` × `anterior`/`posterior`) and keep `canonicalViewBox` (`-170 -80 1064 1680`) padded for calibrated radial explosion vectors (`L-008`, `L-012`).
- Apply `transform-box: fill-box; transform-origin: center;` (`.anatomy-muscle-node`) and animate strictly compositor-safe `transform` and `opacity` (`L-002`).
- Gate hover separation behind fine pointers (`e.pointerType === 'mouse'`) and always provide an explicit "Separate / Assemble Muscles" button + keyboard navigation (`Tab`, `Enter`, `Space`, `Escape`) (`L-003`).
- Honor `prefers-reduced-motion: reduce` with instant state transitions.
- Parametric physique morph rigs (`src/core/physique/parametricRig.ts`) must maintain identical cubic-Bézier SVG path command topology and anchor counts (`L-006`) while scaling anatomically across 7.7-head proportions (`L-009`).
