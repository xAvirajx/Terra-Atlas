---
trigger: glob
glob: "src/components/anatomy/**,src/core/anatomy/**,src/components/physique/**"
---
# Non-Jitter SVG & Parametric Morph Guardrails

- Decouple an immobile transparent SVG hit-test layer (+ ~200ms outer hover-intent hysteresis) from the animated visual cutout layer (`L-001`).
- Apply `transform-box: fill-box; transform-origin: center;` and animate strictly compositor-safe `transform` and `opacity` (`L-002`).
- Gate hover separation behind fine pointers (`e.pointerType === 'mouse'`) and always provide an explicit "Separate / Assemble Muscles" button + keyboard navigation (`L-003`).
- Honor `prefers-reduced-motion: reduce` with instant state transitions.
- Parametric physique morph rigs must maintain identical SVG path command topology and anchor counts (`L-006`).
