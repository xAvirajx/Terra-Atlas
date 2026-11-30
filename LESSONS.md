# LESSONS.md — Persistent Bug, Mistake & Architectural Memory

> **RULE:** Read this file before touching related subsystems. Every time a bug, visual glitch, broken animation, or architectural mistake is diagnosed and fixed, **append a new entry below immediately**. Never delete past lessons.

---

## 1. Entry Template (Copy for Every New Lesson)

* **ID:** `L-XXX`
* **Date:** `YYYY-MM-DD`
* **Subsystem:** `[Anatomy SVG | Motion | Onboarding | Diet/Workout Engine | Logging | Physiology | Avatar Morph | Design/Theme | State/DB]`
* **Symptom:** What visibly broke or behaved unexpectedly.
* **Root Cause:** Exact technical or logical cause.
* **Fix Applied:** How it was resolved (or `Pending` if queued).
* **Prevention Rule:** The permanent rule all agents must follow to prevent recurrence.

---

## 2. Pre-Seeded Architectural Guardrails (Prevent Known Pitfalls From Day 1)

### `L-001` — Exploded Muscle Hover-Jitter Loop
* **Date:** `2026-11-29`
* **Subsystem:** `Anatomy SVG / Motion`
* **Symptom:** Hovering the body figure causes muscles to separate outward, which moves the muscle path out from under the mouse pointer, immediately triggering `mouseleave`, collapsing the figure back, and causing rapid strobe-like jitter.
* **Root Cause:** Attaching hover state (`onMouseEnter` / `onMouseLeave`) directly to moving child `<path>` elements instead of a decoupled static hit-test layer.
* **Fix Applied:** Architectural guardrail defined before implementation and enforced in `AnatomyExplorer.tsx`.
* **Prevention Rule:** Decouple an immobile hover-intent envelope (with ~200–220ms exit hysteresis) from the animated visual muscle cutout layer so translating muscles outward never breaks cursor intersection.

### `L-002` — SVG Transform-Origin Drift Across Browsers
* **Date:** `2026-11-29`
* **Subsystem:** `Anatomy SVG / Motion`
* **Symptom:** Scaling or translating individual SVG muscle groups shifts them wildly off-axis across browsers.
* **Root Cause:** Relying on CSS `transform-origin: center` on raw SVG `<path>` elements without explicit `transform-box: fill-box` or normalized SVG coordinate math.
* **Fix Applied:** `.anatomy-muscle-node` utility in `src/index.css` (`transform-box: fill-box; transform-origin: center;`) paired with canonical viewBox normalization.
* **Prevention Rule:** Normalize all four viewBox coordinate spaces into one canonical space, define explicit directional translation vectors `(dx, dy)` in SVG viewBox units, and apply `transform-box: fill-box; transform-origin: center;` on every animated SVG muscle node.

### `L-003` — Mobile Touch Traps on Hover-Driven Anatomy
* **Date:** `2026-11-29`
* **Subsystem:** `Anatomy SVG / Mobile UX`
* **Symptom:** On touch devices, tapping a muscle triggers a sticky `:hover` state or requires confusing double-taps to open the muscle drawer.
* **Root Cause:** Designing interaction exclusively around desktop mouse hover.
* **Fix Applied:** Pointer-type gating (`e.pointerType === 'mouse'`) plus an explicit "Separate Muscles" / "Assemble Muscles" toggle in `AnatomyExplorer.tsx`.
* **Prevention Rule:** Gate hover-triggered expansion to fine pointers (`e.pointerType === 'mouse'`) and always provide an explicit "Separate / Assemble Muscles" toggle button plus single-tap muscle selection and keyboard navigation (`Tab`, `Enter`, `Escape`).

### `L-004` — Metric/Imperial Double-Conversion Corruption
* **Date:** `2026-11-29`
* **Subsystem:** `Onboarding / Logging`
* **Symptom:** Repeatedly toggling between `kg`/`lbs` or `cm`/`ft-in` causes user weight and height values to drift due to rounding accumulation.
* **Root Cause:** Storing values in the active display unit and mutating stored state on every toggle.
* **Fix Applied:** Canonical SI storage (`weightKg`, `heightCm`) in `UserProfile` and `DailyLogEntry` with pure helpers in `src/core/units/units.ts`.
* **Prevention Rule:** Persist **all** internal weights in `kg` and heights in `cm` (canonical SI units). Perform unit conversion exclusively at the display and input-parser boundary.

### `L-005` — AI-Slop Visual Regression
* **Date:** `2026-11-29`
* **Subsystem:** `Design/Theme`
* **Symptom:** Newly generated screens gradually revert to Inter font, generic Tailwind blue/purple gradients, pure `#000000`/`#FFFFFF`, nested cards, or em-dashes in UI copy.
* **Root Cause:** Agents generating components quickly without referencing `DESIGN.md` CSS custom properties and anti-slop rules.
* **Fix Applied:** Architectural guardrail + `.agents/hooks.json` running `npx impeccable detect src/`.
* **Prevention Rule:** Never hardcode off-palette hex colors or Tailwind defaults. Reference `DESIGN.md` CSS custom properties exclusively, avoid em-dashes in UI copy, never nest cards inside cards, and verify every UI phase with `npx impeccable detect src/` plus live DOM inspection.

### `L-006` — Procedural Physique Avatar Path-Point Mismatch
* **Date:** `2026-11-29`
* **Subsystem:** `Avatar Morph`
* **Symptom:** Morphing between "Starting Physique" and "Projected Physique" SVG shapes causes twisted, inverted, or jagged polygon artifacts mid-transition.
* **Root Cause:** Interpolating between two SVG `<path>` strings that have different command counts or incompatible point ordering.
* **Fix Applied:** Fixed-topology closed cubic-Bézier rig in `src/core/physique/parametricRig.ts` verified by Vitest topology-parity tests in `core.test.ts`.
* **Prevention Rule:** Build the stylized physique avatar using a **parametric matched-point closed SVG rig** (identical command topology and equal anchor-point counts across all physique states driven by continuous scalar proportion parameters).

---

## 3. Diagnosed Session Bugs & Architectural Fixes (`L-007+`)

### `L-007` — `Plus Jakarta Sans` Flagged as Overused Font by `impeccable`
* **Date:** `2026-11-30`
* **Subsystem:** `Design/Theme`
* **Symptom:** `npx impeccable detect src/` flagged `Plus Jakarta Sans` with an `[overused-font]` anti-slop warning, while docs (`DESIGN.md`, `AGENTS.md`, `SPEC.md`, `.agents/rules/earthy-design-tokens.md`) still referenced `Plus Jakarta Sans` after `src/` switched to `DM Sans`.
* **Root Cause:** Initial font stack choice conflicted with `impeccable`'s overused-font detector, and the switch to `DM Sans` in `src/index.css` + `index.html` was not back-propagated into all framework docs and rules.
* **Fix Applied:** Replaced `Plus Jakarta Sans` with `DM Sans` in `src/index.css` & `index.html` (passing `impeccable detect src/` with exit code 0) and synchronized `DESIGN.md`, `AGENTS.md`, `SPEC.md`, and `.agents/rules/earthy-design-tokens.md` on 2026-11-30.
* **Prevention Rule:** Keep `Bricolage Grotesque` (Display), `DM Sans` (Body/UI), and `IBM Plex Mono` (Tabular Telemetry) consistent across `DESIGN.md`, `index.html`, `src/index.css`, and `.agents/rules/earthy-design-tokens.md`; never reintroduce `Inter`, `Roboto`, or `Plus Jakarta Sans`.

### `L-008` — Shoulder-Only / Narrow Hover Hitbox & Duplicate `calves` Key on Exploded Anatomy
* **Date:** `2026-11-30`
* **Subsystem:** `Anatomy SVG / Motion`
* **Symptom:** Hovering lower body zones (quads, calves, torso center) failed to trigger or sustain muscle separation reliably, exploded muscles at 2.5x–3x spread drifted away from `(0, 0)` hit-test paths, and React logged duplicate key collisions for `calves`.
* **Root Cause:** (1) Hover-intent listeners only covered narrow upper-body paths without a full-body head-to-toe envelope; (2) `anatomyData.generated.json` contained duplicate `calves` part entries; (3) immobile hit-test paths at `(0, 0)` diverged from muscles once radial explosion vectors scaled 2.5x–3x.
* **Fix Applied:** Deduplicated `calves` in `scripts/extract-anatomy.mjs` / `anatomyData.generated.json`, expanded `canonicalViewBox` to `-110 -50 944 1590`, added an immobile canonical `<rect x={75} y={80} width={574} height={1360}>` + `strokeWidth={185}` silhouette hull in `AnatomyExplorer.tsx` to own expand stability with `220ms` exit hysteresis, and animated per-muscle hit nodes synchronously with visual muscles.
* **Prevention Rule:** Always verify unique `part.id` + index keys across all 4 anatomy views, ensure the static hover-intent envelope spans the full head-to-toe exploded bounding box, and keep `canonicalViewBox` padded for max `(dx, dy)` spread.

### `L-009` — Uniform Width-Only / Robotic Detached-Tube Physique Morphing
* **Date:** `2026-11-30`
* **Subsystem:** `Avatar Morph`
* **Symptom:** Early physique silhouettes looked like uniform-width geometric blocks with detached straight-line tube arms and failed to reflect stature, BMI, or body-fat differences meaningfully across baselines.
* **Root Cause:** `parametricRig.ts` initially scaled only coarse torso half-widths without anatomical shoulder-deltoid-arm tapering, vertical stature scaling, or BMI/BF% parameterization.
* **Fix Applied:** Rebuilt `src/core/physique/parametricRig.ts` and `PhysiqueFigureSvg.tsx` with 7.7-head anatomical proportions, rounded deltoid-to-hand tapered arms, stature/BMI/BF% responsiveness, mineral gradient shading, and 11 fixed definition seams under `L-006` parity. *(Follow-up enhancement queued in Phase 7 to map regional `muscleStimulus` per zone rather than coarse upper/lower scalars.)*
* **Prevention Rule:** Every parametric physique adjustment must preserve `L-006` cubic-Bézier topology parity while driving anatomically coupled landmarks (deltoid crest, chest, waist, iliac, thigh sweep, calf) rather than uniform horizontal scaling.

### `L-010` — Mobile & Desktop Controlled Numeric Input Clamping Trap
* **Date:** `2026-11-30`
* **Subsystem:** `Onboarding / Logging`
* **Symptom:** Users on mobile touch keyboards or desktop cannot backspace/clear numeric fields (Age, Weight, Height, Sets, Reps, Load, Quick-Log) to type a fresh number; clearing the input immediately snaps it back to `16`, `120`, `1`, `0`, or the prior value.
* **Root Cause:** Controlled `<input type="number">` handlers call `Math.max(min, Number(e.target.value) || min)` or `if (raw > 0) setState(...)` synchronously inside `onChange` (`OnboardingWizard.tsx`, `DailyLogger.tsx`, `TodaysFocusBar.tsx`, `MuscleDrawer.tsx`, `WorkoutSessionRunner.tsx`), rejecting intermediate empty/partial strings.
* **Fix Applied:** Created pure `parseAndValidateNumericDraft` (`src/core/units/numericValidation.ts`) and shared `<NumericField>` (`src/components/common/NumericField.tsx`) backed by raw string draft state, `type="text"` + `inputMode="numeric"` / `"decimal"`, and non-destructive `onBlur`/submit validation across all 5 components.
* **Prevention Rule:** Never clamp or fallback-coerce controlled numeric inputs inside `onChange`. Store an intermediate string draft (allowing `''` and partial values freely) with `inputMode="decimal"` / `"numeric"`, and validate non-destructively on `onBlur` or form submission, focusing the first invalid field.

### `L-011` — Abrupt Light/Dark Theme Switch Snap
* **Date:** `2026-11-30`
* **Subsystem:** `Design/Theme`
* **Symptom:** Toggling between Light (*Travertine & Terracotta*) and Dark (*Volcanic Basalt & Ochre*) modes switches all background and ink colors instantaneously in a single frame.
* **Root Cause:** `AtlasContext.tsx` toggled `data-theme` on `document.documentElement` synchronously without progressive View Transitions or scoped fallback transitions.
* **Fix Applied:** Implemented `420ms` (`cubic-bezier(0.22, 1, 0.36, 1)`) circular clip-path reveal from the theme toggle button's `(x, y)` coordinates via `document.startViewTransition` + `flushSync` in `AtlasContext.tsx` and `AppShell.tsx`, a scoped `450ms` `.theme-transitioning` CSS fallback in `src/index.css` (removed immediately after completion so SVG hover physics stay fast), animated Sun/Moon icon crossfade, and strict `prefers-reduced-motion: reduce` support.
* **Prevention Rule:** Use progressive View Transitions (`startViewTransition` + `flushSync`) or a temporary scoped `.theme-transitioning` class removed after `450ms` rather than permanent wildcard `*` transitions, and always honor `prefers-reduced-motion: reduce`.

### `L-012` — Touch-First Muscle Separation Parity & Calibrated Explosion Gaps
* **Date:** `2026-11-30`
* **Subsystem:** `Anatomy SVG / Mobile UX`
* **Symptom:** On mobile/tablet touch screens without hover, users had to notice a separate button before exploding crowded resting muscles, neighboring muscle groups (delts, biceps, forearms, abs, obliques, quads, calves) sat slightly close when exploded, and `calves` + `tibialis` produced duplicate `calves` part entries in anterior views.
* **Root Cause:** Hover expansion only fired for fine pointers (`e.pointerType === 'mouse'`), `scripts/extract-anatomy.mjs` was out of sync with `anatomyData.generated.json` and did not merge `tibialis` into `calves`, and `(dx, dy)` separation vectors needed wider spacing with extra `canonicalViewBox` padding for `390px` viewports.
* **Fix Applied:** Synced `scripts/extract-anatomy.mjs` to merge anterior `tibialis` into `calves` (zero duplicate IDs across all 4 views), increased radial `(dx, dy)` separation vectors with padded `canonicalViewBox` (`-170 -80 1064 1680`), added an `Assembled` | `Separated` segmented control, implemented the coarse-pointer two-tap touch flow with `"Tap any muscle to inspect · [Assemble]"` hint pill, docked mobile specimen callouts below the SVG, and added a `< 768px` Quick Muscle Chip Bar in `AnatomyExplorer.tsx`.
* **Prevention Rule:** Keep `scripts/extract-anatomy.mjs` as the single generator of `anatomyData.generated.json` with unique `part.id`s per view, calibrate `canonicalViewBox` against true path bounding boxes after `(dx, dy)` changes, and always support a non-hover two-tap touch flow plus scrollable thumb chips on mobile.

### `L-013` — CSS Grid `minmax(auto, 1fr)` Mobile Overflow & Parametric Hip-Thigh C1 Continuity
* **Date:** `2026-11-30`
* **Subsystem:** `Avatar Morph / Mobile UX`
* **Symptom:** On `390x844` mobile, `/physique` overflowed horizontally by `~152 px` because an exercise-attribution line inside the right rail stretched the grid track; additionally, the initial Female and Male trochanter Bézier control points created a sharp outward hip flare on Female baseline cards and an exaggerated hourglass pinch on Male profiles.
* **Root Cause:** (1) CSS Grid tracks default to `minmax(auto, 1fr)`, so `<p className="truncate">` (`white-space: nowrap`) inside grid columns lacking `min-w-0` expanded the parent grid to the unwrapped string width (`507.5 px`); (2) incoming/outgoing cubic-Bézier handles at `hipPeak` diverged laterally instead of sharing vertical C1 tangent alignment, and resting male/female trochanter offsets exceeded proportional anatomical breadth.
* **Fix Applied:** Added `min-w-0` to both CSS Grid columns in `PhysiqueVisualizer.tsx` and `OnboardingWizard.tsx`, replaced `truncate` with `break-words` in Regional Shape Attribution, enforced vertical C1 tangent handles (`cp2_in.x === node.x === cp1_out.x`) at waist/hip/thigh extrema in `bezierPathBuilder.ts`, and calibrated trochanter soft-tissue offsets in `skeletalRig.ts`.
* **Prevention Rule:** Always pair CSS Grid column wrappers (`lg:col-span-*`) with `min-w-0` whenever children contain long text or controls, avoid `white-space: nowrap` (`truncate`) inside mobile grid cards, and enforce vertical/collinear C1 tangents across lateral body-contour extrema (`lat`, `waist`, `hip`, `thigh`, `calf`).

### `L-014` — Desktop Header Nav Wrapping & Touch State-Aware Prompt Copy
* **Date:** `2026-11-30`
* **Subsystem:** `Layout / Mobile UX`
* **Symptom:** At `1440x900`, the desktop `<header>` navigation bar wrapped multi-word route labels (`Anatomy Atlas`, `Nutrition & Split`, `Daily Log`, `Weekly Physiology`, `Physique Morph`) and the `Personalize Plan` CTA across two lines; additionally, on mobile `< 768px`, the instruction box below the Anatomy Atlas SVG still read `"Tap the figure to separate muscles..."` even when `isExpanded` was already `true`.
* **Root Cause:** Brand link, `NavLink` items, and CTA lacked `shrink-0 whitespace-nowrap` while the brand subtitle displayed at `sm:` (`1280px` container), and the `<md` hint span in `AnatomyExplorer.tsx` was static instead of branching on `isExpanded`.
* **Fix Applied:** Added `shrink-0 whitespace-nowrap` across brand, `NavLink` items, and `/onboarding` CTA (`hidden xl:inline` on `"Anatomy & Physiology"` subtitle) in `AppShell.tsx`, and rendered state-aware assembled/separated mobile prompt copy in `AnatomyExplorer.tsx`.
* **Prevention Rule:** Always constrain horizontal `<header>` navigation items with `shrink-0 whitespace-nowrap` (deferring optional brand eyebrows to `xl:inline`), and ensure interactive helper banners reflect the active exploded/assembled state cleanly.

---

## 4. Active Session Summary Table

| ID | Subsystem | Summary | Status |
| :--- | :--- | :--- | :---: |
| `L-007` | `Design/Theme` | `Plus Jakarta Sans` flagged `[overused-font]`; standardized on `DM Sans` across `src/` & docs. | Resolved |
| `L-008` | `Anatomy SVG` | Shoulder-only hover hitbox, duplicate `calves` key, and 2.5x–3x spread viewBox clipping. | Resolved |
| `L-009` | `Avatar Morph` | Uniform width-only detached-tube morph rebuilt to ANSUR II 14-region `0 0 360 720` joint-anchored rig (`L-006` parity). | Resolved |
| `L-010` | `Onboarding / Logging` | Controlled numeric `onChange` clamping replaced by `<NumericField>` draft validation. | Resolved |
| `L-011` | `Design/Theme` | Smooth `420ms` View Transitions circular reveal + `450ms` `.theme-transitioning` fallback. | Resolved |
| `L-012` | `Anatomy SVG / Mobile` | Touch two-tap flow, `Assembled`/`Separated` control, Quick Muscle Chip Bar, calibrated gaps. | Resolved |
| `L-013` | `Avatar Morph / Mobile` | Fixed CSS Grid `min-w-0` mobile overflow and C1 hip-to-thigh Bézier continuity. | Resolved |
| `L-014` | `Layout / Mobile UX` | Single-line `AppShell` header nav (`shrink-0 whitespace-nowrap`) and state-aware mobile SVG hint copy. | Resolved |
