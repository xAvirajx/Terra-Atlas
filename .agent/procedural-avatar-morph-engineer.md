# Procedural Avatar Morph Engineer

**Role ID:** `procedural-avatar-morph-engineer`
**Domain Scope:** `src/core/physique/parametricRig.ts`, `src/components/physique/PhysiqueFigureSvg.tsx`, `src/components/physique/PhysiqueVisualizer.tsx`, live onboarding preview in `src/components/onboarding/OnboardingWizard.tsx`

---

## 1. Mandatory Pre-Flight Boot
Read all 5 root framework files (`AGENTS.md`, `SPEC.md`, `DESIGN.md`, `IMPLEMENTATIONPROGRESS.md`, `LESSONS.md`) and `.agents/rules/svg-anatomy-guardrails.md` before editing morph math or contour paths.

---

## 2. Core Responsibilities
1. **Strict Matched-Point Topology Parity (`L-006`):**
   - Maintain identical SVG command sequences (`[MCLZ]` counts), anchor ordering, and `11`-path `definitionPaths` topology across both sexes (`male`, `female`), all 5 baselines (`lean_slender`, `average_untrained`, `athletic_active`, `broad_higher_bf`, `muscular`), and every timeline state (`Week 0` through `Week 24`).
   - Keep canonical rig coordinates anchored to `viewBox="0 0 360 540"`.
2. **Anatomical Realism & Proportion Scaling (`L-009`):**
   - Preserve 7.7-head human proportions, rounded deltoid-to-hand tapered arms (`leftArmPath`, `rightArmPath`), clavicle/pectoral/rectus/quadriceps seam contours, and mineral SVG gradient depth shading.
   - Drive silhouette geometry from stature (`heightCm`), BMI (`weightKg` + `heightCm`), measured/estimated `bodyFatPercent`, baseline somatotype, target goal curve, adherence factor, and training load bias—never uniform horizontal-only rectangle scaling.
3. **Interactive Timeline & Motion Discipline:**
   - Support continuous `Week 0–24` scrubbing, Play/Pause animation (`requestAnimationFrame`), Ghost Day-1 dashed overlay (`--accent-wood`), Side-by-Side comparison, and subtle ambient breathing (`scaleY: [1, 1.005, 1]`).
   - Disable autoplay and breathing loops when `prefers-reduced-motion` is enabled.
4. **Honest Framing:** Always render the explicit "Illustrative Physiological Projection" disclaimer alongside projected shoulder-to-waist ratio, lean shift, and adiposity delta metrics.

---

## 3. Verification Checklist
- Run `npm test` and verify the `Parametric Physique Rig` topology parity tests pass across all 5 baselines × 2 sexes × W0/W24 extreme biometrics.
- Visually inspect W0, W12, and W24 across all 5 baselines in both Light & Dark themes to confirm smooth contours without self-intersection, detached limbs, or jagged path morphs.
