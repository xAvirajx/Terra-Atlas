# SPEC.md — Product & Technical Specification

**Project Name:** Terra Atlas (Editorial Anatomy & Physiology Tracker)
**Status:** Locked v1.0
**Source of Truth:** All implementation tasks in `IMPLEMENTATIONPROGRESS.md` trace directly to sections in this document.

---

## 1. Locked Architectural Decisions

1. **Web Stack & App Path:** **Vite + React + TypeScript + React Router** with pure framework-agnostic domain engines in `src/core/` (zero DOM/browser dependencies) so a future mobile app (Capacitor / React Native / Flutter) can reuse the exact same logic.
2. **V1 Data Persistence:** **Local-first IndexedDB + `localStorage`** with full JSON export/import backup and zero login friction.
3. **Meal Plan Granularity:** **Macro/calorie targets + Region-specific meal menus** (Indian/South Asian, Mediterranean, Western) matched to dietary pattern (Omnivore, Vegetarian, Eggetarian, Vegan, Pescatarian), meal frequency (3 to 5 meals/day), and allergy exclusions.
4. **Physique Visualizer (V1):** **Parametric Multi-Zone SVG Morphing** (matched-point closed SVG contour rigs with cubic-Bézier interpolation via `motion/react`), keeping Rive / 3D out of V1 scope.
5. **Landing Experience & Design System:** **Direct into Interactive Anatomy Atlas** (with a calm "Personalize My Plan" CTA), using `DESIGN.md`'s WCAG-verified Travertine & Terracotta (Light) and Volcanic Basalt & Ochre (Dark) palettes and `Bricolage Grotesque` + `Plus Jakarta Sans` + `IBM Plex Mono`.

---

## 2. Core Feature Specifications

### Pillar 1: Explodable Dual-Gender Interactive Muscle Anatomy Explorer
* **Models:** Male and Female anatomical figures with Anterior (Front) and Posterior (Back) views and full keyboard navigation (`Tab`, `Enter`, `Escape`).
* **Asset Provenance & Gap Remediation:** Port and normalize the MIT-licensed SVG geometry from `react-native-body-highlighter` (v3.2.0) into a clean web-native JSON/TS geometry registry (`src/core/anatomy/`), normalizing all four viewBox coordinate offsets into one canonical space, preserving outer body silhouettes, splitting posterior upper-back into `lats` and `middle-back`, adding `abductors`, and supplying posterior head and ankle outline paths on the female model.
* **Signature Hover-Separation ("Exploded Anatomy"):**
  * Resting state: muscles sit naturally inside the human silhouette.
  * Desktop hover (or mobile/accessibility "Separate / Assemble Muscles" toggle): muscles translate radially outward by calibrated `(dx, dy)` vectors while gently ghosting the outer silhouette.
  * Anti-jitter layer separation: immobile transparent hit-test layer + outer hover-intent zone (~200ms exit hysteresis) decoupled from animated visual cutout layer (`transform-box: fill-box; transform-origin: center;`, compositor-only `transform` and `opacity`, `prefers-reduced-motion` instant transition).
  * Individual focus: `scale(1.04)`, Terracotta primary fill, Eucalyptus Sage highlight on synergist muscles, and unobtrusive anatomical callout.
* **Muscle Knowledge & Exercise Drawer:** Side sheet (desktop) / bottom sheet (mobile) with:
  * **Train This Muscle:** Curated exercises from the locally bundled public-domain **Free Exercise DB** (`yuhonas/free-exercise-db`, Unlicense) mapped deterministically 1:1 to SVG muscle IDs and dynamically filtered by the user's owned equipment and modality, plus "Log Exercise" quick action.
  * **Knowledge & Anatomy:** Plain-English anatomy brief (origin/insertion function, primary movement pattern, antagonist/synergist pairing, weekly set guidelines, recovery window).
* **Live Recovery Heatmap:** Toggleable overlay tinting muscles by recent training stimulus and recovery status (Fresh, Trained Today, Recovering / High Volume).

### Pillar 2: Low-Friction Onboarding & Biometric/Modality Intake
Progressive multi-step flow where every input has a persistent visible `<label>` (never placeholder-only):
1. **Biometrics:** Height (`cm` or `ft/in`), Weight (`kg` or `lbs`), Age, Biological Sex / Figure Preference (`Male` / `Female`), Activity Level, optional Body Fat % (with visual silhouette estimator).
2. **Current Physique Baseline:** Visual card selector mapped to calibrated somatotype parameters (`Lean/Slender`, `Average/Untrained`, `Athletic/Active`, `Broad/Higher Body Fat`, `Muscular`).
3. **Target Physique Goal:** `Lean & Defined (Fat Loss)`, `Athletic Recomposition`, `Lean Hypertrophy (Muscle Gain)`, `Strength & Power`, or `Endurance & Conditioning`.
4. **Equipment & Training Modality:** `Full Commercial Gym`, `Home Dumbbells/Bench/Bands`, `Pure Bodyweight / Calisthenics`, `Cardio & Running/Cycling`, or `Hybrid`, granular equipment checklist, and weekly training days (`2` to `6` days/week).
5. **Dietary Preferences & Constraints:** Cultural cuisine style (`Indian / South Asian`, `Mediterranean`, `Western`), dietary pattern (`Omnivore`, `Vegetarian`, `Eggetarian`, `Vegan`, `Pescatarian`), meal frequency (`3` to `5` meals/day), and allergies/exclusions.

### Pillar 3: Evidence-Based Curated Diet Plan & Training Journey Engine
All math lives in pure, unit-tested TypeScript modules (`src/core/`):
* **Energy Expenditure Engine:**
  * Default BMR: **Mifflin-St Jeor (1990)** (`10*kg + 6.25*cm - 5*age + 5` male / `- 161` female).
  * Lean-Mass Option: **Katch-McArdle** (`370 + 21.6 * LBM_kg`) when the user supplies a measured body-fat reading (e.g., DEXA/skinfold).
  * Honest TDEE confidence band rounded to the nearest `50 kcal` + 3-week empirical calibration prompt adjusting daily targets by `±100 kcal` based on observed weekly trend weight.
* **Goal-Specific Calorie & Macro Rules:**
  * **Fat Loss:** Lean-mass-sparing target `0.5% to 0.7%` body weight/week (capped safe deficit); Protein `1.9 to 2.6 g/kg BW` (or `2.3 to 3.1 g/kg LBM` if BF known) across `>=3` protein-rich meals/day; Fats `>=0.7 g/kg` floor (~20 to 25% kcal); remaining calories to carbs.
  * **Lean Hypertrophy:** Conservative surplus `+250 to +400 kcal/day`; Protein `1.6 to 2.2 g/kg BW/day`; Carbs `3 to 5+ g/kg`; Fats `20 to 30% kcal`.
  * **Body Recomposition:** Slight deficit (`~100 to 200 kcal`) or maintenance with `1.8 to 2.2 g/kg BW` protein and progressive resistance overload.
  * **Periodic Refeeds / Diet Breaks:** Suggest a 1-week maintenance diet break after `8 to 10` continuous deficit weeks or during a persistent `14+ day` weight plateau paired with elevated logged hunger.
* **Curated Training Journey:** Multi-week split matched strictly to chosen modality (Gym PPL / Upper-Lower / Full Body; Calisthenics progression ladder; Cardio Zone-2 + intervals; or Hybrid) using ONLY bundled `free-exercise-db` exercises filtered by owned equipment.

### Pillar 4: Daily Training Logger & Deterministic Weekly Adaptation Digest
* **Fast Daily Logging:** Log workouts (exercises, sets, reps, load or bodyweight progression, RPE/RIR, cardio duration/effort), daily body weight, diet adherence check-ins, hydration, and subjective sliders (`Hunger`, `Energy/Readiness`, `Soreness`, `Sleep` 1 to 5).
* **Deterministic Weekly Adaptation Digest ("What Is Changing Inside & Out"):**
  * Keyed by `(weekNumber, energyPhase, trainingModality, loggedConsistency, loggedWeightTrend, loggedHunger)` with peer-reviewed citations, source tooltips, and a clear non-medical educational disclaimer:
    * **Weeks 1 to 2 (Fluid, Neural & Acute Appetite Phase):** Glycogen (~500 g binding 3 to 4 g water/g causing ±1.0 to 2.5 kg shifts), plasma volume expansion (10 to 14 days), acute post-workout appetite signaling (Schubert et al., 2014: acylated ghrelin -16.5%, PYY +8.9%, PP +15%, GLP-1 +13.1% trend p=0.078), neural recruitment & firing rate (+3.3 ± 2.5 pps) + transient edema.
    * **Weeks 3 to 6 (Damage Attenuation & Endocrine Drift):** Repeated-bout attenuation shifting MyoPS into true structural hypertrophy (Damas et al., 2016), mitochondrial network remodeling by week 6, chronic deficit leptin/ghrelin drift & hunger `>=4/5` trigger.
    * **Weeks 7 to 12+ (Visible Hypertrophy & Metabolic Adaptation):** Cumulative myofibrillar growth and adipose reduction, movement efficiency & adaptive thermogenesis / NEAT drift (ISSN 2026 notes), HERITAGE modest RHR drop over 20 weeks, and 14-day plateau diet break guidance.
  * **Physical Changes:** Translates logged progressive overload, weekly sets per muscle group (projected onto the Anatomy Recovery Heatmap), and 7-day moving-average weight trend into realistic weekly physical milestones.

### Pillar 5: Animated Parametric Physique Projection (Non-Photo)
* **Stylized Vector Rig:** Male & Female matched-point closed SVG anatomical contour rigs (shoulders/delts, chest/lats, waist/obliques, arms, quads/glutes + definition contour strokes scaling with leanness and logged hypertrophy volume).
* **Dynamic Inputs:** Baseline (`Week 0`) from onboarding + Projected Trajectory (`Week 4 / 8 / 12 / 24`) driven by goal and updated live by logged adherence, regional progressive overload volume, and weight trend.
* **Interactive Controls:** Continuous Week Timeline Scrubber (`W0` to `W24`), Play/Pause animation, Side-by-Side / Ghost Day-1 Contour Overlay toggle, subtle ambient breathing (`prefers-reduced-motion` compliant), and explicit "Illustrative physiological projection" label.
