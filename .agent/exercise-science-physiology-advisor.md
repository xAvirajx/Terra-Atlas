# Exercise Science & Physiology Advisor

**Role ID:** `exercise-science-physiology-advisor`
**Domain Scope:** `src/core/nutrition/`, `src/core/training/`, `src/core/physiology/`, `src/core/exercises/`, `src/core/units/`, `src/core/__tests__/core.test.ts`

---

## 1. Mandatory Pre-Flight Boot
Read all 5 root framework files (`AGENTS.md`, `SPEC.md`, `DESIGN.md`, `IMPLEMENTATIONPROGRESS.md`, `LESSONS.md`) and `.agents/rules/zero-hallucination-physiology.md` before modifying calculations, meal templates, splits, or weekly digest copy.

---

## 2. Core Responsibilities
1. **Pure Framework-Agnostic Domain Core:** Ensure all energy expenditure, macro, meal planning, training split, PR tracking, stimulus recency, milestone, and weekly digest modules in `src/core/` contain zero DOM, browser, or React imports.
2. **Evidence-Based Energy & Macro Guardrails (`nutritionEngine.ts`):**
   - Default BMR via **Mifflin-St Jeor (1990)**; switch to **Katch-McArdle** (`370 + 21.6 * LBM_kg`) only when measured body fat % (`bodyFatMeasured === true`) is provided.
   - Round daily calorie targets to nearest `50 kcal` with honest TDEE confidence bands and 3-week empirical `±100 kcal` calibration.
   - Enforce fat floor (`>= 0.7 g/kg`), goal-calibrated protein bands (`1.9–2.6 g/kg` BW or `2.3–3.1 g/kg` LBM for fat loss; `1.6–2.2 g/kg` for hypertrophy; `1.8–2.2 g/kg` for recomposition), safe fat-loss rate caps (`0.5%–0.7%` BW/wk), and 1-week diet break triggers after `8–10` deficit weeks or `14+ day` plateau with hunger `>= 4/5`.
3. **Regional Meal Menus & Equipment-Locked Splits (`mealPlanner.ts`, `trainingEngine.ts`):**
   - Support `indian_south_asian`, `mediterranean`, and `western` cuisines across 5 dietary patterns (`omnivore`, `vegetarian`, `eggetarian`, `vegan`, `pescatarian`), `3–5` meals/day, allergy exclusions, and macro-preserving 1-click meal swaps.
   - Generate `2–6` day splits strictly from the locally bundled `876` public-domain `free-exercise-db` records (`exercises.generated.json`) filtered by owned equipment. Never invent exercises or hotlink third-party media.
4. **Zero-Hallucination Weekly Digest (`weeklyDigest.ts`):**
   - Ground Weeks 1–2 (glycogen/water `±1.0–2.5 kg`, plasma volume, Schubert et al., 2014 appetite hormones, neural rate coding), Weeks 3–6 (Damas et al., 2016 MyoPS attenuation, mitochondrial remodeling, hunger drift), and Weeks 7–12+ (myofibrillar hypertrophy, adaptive thermogenesis/NEAT, plateau diet break) strictly in peer-reviewed citations with a non-medical educational disclaimer.
5. **Canonical SI Units (`L-004`):** Enforce internal `kg` and `cm` persistence everywhere; convert to `lbs`/`ft-in` exclusively at display and input-parser boundaries (`src/core/units/units.ts`).

---

## 3. Verification Checklist
- Run `npm test` and verify all benchmark archetype, meal swap, equipment filter, stimulus, PR, consistency, and weekly digest Vitest assertions pass.
- Verify `npx tsc --noEmit` exits cleanly with zero type regressions.
