# LESSONS.md — Persistent Bug, Mistake & Architectural Memory

> **RULE:** Read this file before touching related subsystems. Every time a bug, visual glitch, broken animation, or architectural mistake is diagnosed and fixed, **append a new entry below immediately**. Never delete past lessons.

---

## 1. Entry Template (Copy for Every New Lesson)

* **ID:** `L-XXX`
* **Date:** `YYYY-MM-DD`
* **Subsystem:** `[Anatomy SVG | Motion | Onboarding | Diet/Workout Engine | Logging | Physiology | Avatar Morph | Design/Theme | State/DB]`
* **Symptom:** What visibly broke or behaved unexpectedly.
* **Root Cause:** Exact technical or logical cause.
* **Fix Applied:** How it was resolved.
* **Prevention Rule:** The permanent rule all agents must follow to prevent recurrence.

---

## 2. Pre-Seeded Architectural Guardrails (Prevent Known Pitfalls From Day 1)

### `L-001` — Exploded Muscle Hover-Jitter Loop
* **Date:** `2026-11-29`
* **Subsystem:** `Anatomy SVG / Motion`
* **Symptom:** Hovering the body figure causes muscles to separate outward, which moves the muscle path out from under the mouse pointer, immediately triggering `mouseleave`, collapsing the figure back, and causing rapid strobe-like jitter.
* **Root Cause:** Attaching hover state (`onMouseEnter` / `onMouseLeave`) directly to moving child `<path>` elements instead of a decoupled static hit-test layer.
* **Fix Applied:** Architectural guardrail defined before implementation.
* **Prevention Rule:** Decouple an immobile transparent SVG hit-test layer (plus an outer figure hover-intent zone with ~200ms exit hysteresis) from the animated visual muscle cutout layer so translating muscles outward never breaks cursor intersection.

### `L-002` — SVG Transform-Origin Drift Across Browsers
* **Date:** `2026-11-29`
* **Subsystem:** `Anatomy SVG / Motion`
* **Symptom:** Scaling or translating individual SVG muscle groups shifts them wildly off-axis across browsers.
* **Root Cause:** Relying on CSS `transform-origin: center` on raw SVG `<path>` elements without explicit `transform-box: fill-box` or normalized SVG coordinate math.
* **Fix Applied:** Architectural guardrail defined before implementation.
* **Prevention Rule:** Normalize all four viewBox coordinate spaces into one canonical space, define explicit directional translation vectors `(dx, dy)` in SVG viewBox units, and apply `transform-box: fill-box; transform-origin: center;` on every animated SVG muscle node.

### `L-003` — Mobile Touch Traps on Hover-Driven Anatomy
* **Date:** `2026-11-29`
* **Subsystem:** `Anatomy SVG / Mobile UX`
* **Symptom:** On touch devices, tapping a muscle triggers a sticky `:hover` state or requires confusing double-taps to open the muscle drawer.
* **Root Cause:** Designing interaction exclusively around desktop mouse hover.
* **Fix Applied:** Architectural guardrail defined before implementation.
* **Prevention Rule:** Gate hover-triggered expansion to fine pointers (`e.pointerType === 'mouse'`) and provide an explicit "Separate / Assemble Muscles" toggle button plus single-tap muscle selection for touch screens and keyboard navigation.

### `L-004` — Metric/Imperial Double-Conversion Corruption
* **Date:** `2026-11-29`
* **Subsystem:** `Onboarding / Logging`
* **Symptom:** Repeatedly toggling between `kg`/`lbs` or `cm`/`ft-in` causes user weight and height values to drift due to rounding accumulation.
* **Root Cause:** Storing values in the active display unit and mutating stored state on every toggle.
* **Fix Applied:** Architectural guardrail defined before implementation.
* **Prevention Rule:** Persist **all** internal weights in `kg` and heights in `cm` (canonical SI units). Perform unit conversion exclusively at the display and input-parser boundary.

### `L-005` — AI-Slop Visual Regression
* **Date:** `2026-11-29`
* **Subsystem:** `Design/Theme`
* **Symptom:** Newly generated screens gradually revert to Inter font, generic Tailwind blue/purple gradients, pure `#000000`/`#FFFFFF`, nested cards, or em-dashes in UI copy.
* **Root Cause:** Agents generating components quickly without referencing `DESIGN.md` CSS custom properties and anti-slop rules.
* **Fix Applied:** Architectural guardrail defined before implementation.
* **Prevention Rule:** Never hardcode off-palette hex colors or Tailwind defaults. Reference `DESIGN.md` CSS custom properties exclusively, avoid em-dashes in UI copy, never nest cards inside cards, and verify every UI phase with `npx impeccable detect src/`.

### `L-006` — Procedural Physique Avatar Path-Point Mismatch
* **Date:** `2026-11-29`
* **Subsystem:** `Avatar Morph`
* **Symptom:** Morphing between "Starting Physique" and "Projected Physique" SVG shapes causes twisted, inverted, or jagged polygon artifacts mid-transition.
* **Root Cause:** Interpolating between two SVG `<path>` strings that have different command counts or incompatible point ordering.
* **Fix Applied:** Architectural guardrail defined before implementation.
* **Prevention Rule:** Build the stylized physique avatar using a **parametric matched-point closed SVG rig** (identical command topology and equal anchor-point counts across all physique states driven by continuous scalar proportion parameters).

---

## 3. Active Session Bug & Regression Log

| ID | Date | Subsystem | Summary | Status |
| :--- | :--- | :--- | :--- | :--- |
| `L-007` | `2026-11-30` | `Design/Theme` | `impeccable detect src/` flags `Plus Jakarta Sans` as `[overused-font]`; `DM Sans` passes exit code 0 alongside `Bricolage Grotesque` & `IBM Plex Mono`. | Active |
| `L-008` | `2026-11-30` | `Anatomy SVG` | Duplicate `calves` part entries caused React key collisions (`vis-grp-calves`/`hit-grp-calves`); immobile hit-test paths at `(0,0)` diverge from muscles once exploded 2.5x-3x unless hit nodes track `(dx, dy)` while an immobile full-body hull owns expand stability. | Active |
| `L-009` | `2026-11-30` | `Avatar Morph` | Sparse straight-line silhouettes with detached tube arms look robotic; use 7.7-head anatomical proportions, rounded deltoid-to-hand tapered arms, stature/BMI/BF% responsiveness, and mineral gradient shading under L-006 topology parity. | Active |
