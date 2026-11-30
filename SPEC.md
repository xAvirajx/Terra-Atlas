# SPEC.md — Product & Technical Specification

**Project Name:** Terra Atlas (Editorial Anatomy & Physiology Tracker)
**Status:** Locked v1.5 Baseline (with Open Interrogation Queue)
**Source of Truth:** All implementation tasks in `IMPLEMENTATIONPROGRESS.md` trace directly to sections in this document.

---

## 1. Locked Architectural Decisions

1. **Web Stack & Core Separation:** **Vite + React + TypeScript + React Router (`BrowserRouter`)** with pure framework-agnostic domain engines in `src/core/` (zero DOM/browser dependencies) so a future mobile client (Capacitor / React Native / Flutter) reuses the exact same calculation and data modules.
2. **Local-First Data Persistence:** **IndexedDB + `localStorage`** (`src/core/storage/db.ts`) with full JSON export/import backup, Demo Mode isolation (`appMode === 'demo'` never overwrites personal logs), and zero login friction.
3. **Meal Plan Granularity:** **Macro/calorie targets + Region-specific meal menus** (`Indian / South Asian`, `Mediterranean`, `Western`) matched to dietary pattern (`Omnivore`, `Vegetarian`, `Eggetarian`, `Vegan`, `Pescatarian`), meal frequency (`3` to `5` meals/day), allergy exclusions, and deterministic 1-click per-slot meal swaps.
4. **Physique Visualizer:** **Joint-Anchored Piecewise Cubic-Bézier Morphing** (`src/core/physique/skeletalRig.ts`, `bezierPathBuilder.ts`, `physiologyEngine.ts`, `exerciseMapper.ts`) using matched-point `1 M + 38 C + Z` closed cubic-Bézier SVG rigs in canonical `0 0 360 720` space calibrated to ANSUR II skeletal landmarks and driven by a 5-stage, 14-region sports-science physiology engine connected to the bundled 876 `free-exercise-db` catalog, keeping Rive and 3D WebGL out of V1 scope.
5. **Design System & Landing Flow:** Two-path **Welcome Gate** (*Build My Own Profile* vs. *Explore with Demo Data First*) leading directly into the **Interactive Anatomy Atlas**, styled with `DESIGN.md`'s WCAG 2.1 verified *Travertine & Terracotta* (Light) and *Volcanic Basalt & Ochre* (Dark) palettes and `Bricolage Grotesque` + `DM Sans` + `IBM Plex Mono`.

---

## 2. Core Feature Specifications (Features 1–6)

### Feature 1: Explodable Dual-Gender Interactive Muscle Anatomy Explorer
* **Models & Views:** Male and Female anatomical figures with Anterior (Front) and Posterior (Back) views, covering 21 interactive `InteractiveMuscleId` groups (`trapezius`, `lats`, `middle-back`, `lower-back`, `chest`, `biceps`, `triceps`, `forearm`, `back-deltoids`, `front-deltoids`, `abs`, `obliques`, `adductor`, `abductors`, `quadriceps`, `hamstring`, `gluteal`, `calves`, `neck`) plus non-interactive silhouette landmarks (`head`, `knees`, `ankles`, `hands`, `feet`), and full keyboard navigation (`Tab`, `Enter`, `Space`, `Escape`).
* **Asset Provenance & Gap Remediation:** Ported and normalized from MIT-licensed `react-native-body-highlighter` (`v3.2.0`) via `scripts/extract-anatomy.mjs` into `src/core/anatomy/anatomyData.generated.json` with canonical viewBox `-170 -80 1064 1680`, preserved outer body silhouettes, posterior `upper-back` split into distinct `lats` and `middle-back`, `abductors` added, anterior `tibialis` merged into `calves` (`L-008`, `L-012`), and female posterior `head` and `ankles` paths supplied.
* **Signature Hover-Separation ("Exploded Anatomy"):**
  * Resting state: muscles sit cohesively inside the human silhouette.
  * Desktop fine-pointer hover (`e.pointerType === 'mouse'`), segmented `Assembled` | `Separated` control, or coarse-pointer two-tap flow (`L-003`, `L-012`): muscles translate radially outward by calibrated `(dx, dy)` vectors while ghosting the outer silhouette (`opacity: 0.24`), and mobile (`< 768px`) provides a Quick Muscle Chip Bar for 1-tap thumb access.
  * Anti-jitter layer architecture (`L-001`, `L-002`, `L-008`): an immobile canonical full-body `<rect>` + silhouette hull (`strokeWidth={185}`) owns expand/collapse stability with ~220ms exit hysteresis, decoupled from animated visual cutouts (`transform-box: fill-box; transform-origin: center;`, spring `stiffness: 240, damping: 26, mass: 0.9`, `prefers-reduced-motion` instant fallback) and synchronized per-muscle hit targets.
  * Individual focus: `scale(1.04)`, Terracotta primary fill (`--accent-rust`), Eucalyptus Sage highlight (`--svg-synergist`) on synergist muscles, and a non-overlapping specimen callout.
* **Muscle Knowledge & Exercise Drawer (`MuscleDrawer.tsx`):** Side sheet (desktop) / bottom sheet (mobile) with:
  * **Train This Muscle:** Exercises from the locally bundled public-domain **Free Exercise DB** (`yuhonas/free-exercise-db`, `876` exercises in `src/data/exercises.generated.json`) mapped deterministically 1:1 to `InteractiveMuscleId`, filtered dynamically by the user's modality and owned equipment, with expandable instructions and 1-tap "Log Set" quick action.
  * **Knowledge & Anatomy:** Scientific name, anatomical region, movement pattern, synergist/antagonist pairings, weekly set target, and recovery window (`src/core/anatomy/muscleKnowledge.ts`).
* **Live Recovery Heatmap:** Segmented toggle (`Explore Atlas` | `Recovery Heatmap`) tinting muscles by 7-day stimulus and recency (`Trained < 24h` Terracotta, `Rebuilding 24–48h` Ochre, `Fresh / Ready 48h+` Sage, `Untrained` Neutral).

### Feature 2: Low-Friction Progressive Onboarding & Biometric/Modality Intake
5-step progressive flow (`OnboardingWizard.tsx`) with persistent visible `<label>` on every input, metric/imperial toggle (`L-004`), and live parametric figure preview rail (Steps 1–3):
1. **Biometrics:** First name/label, Age (`16–90`), Biological sex & anatomy figure (`male` / `female`), Weight (`kg` or `lb`), Height (`cm` or `ft/in`), Activity multiplier (`1.25x` to `1.72x`), optional Body Fat % (`5–55%`), and "Measured via DEXA / skinfold" Katch-McArdle opt-in.
2. **Current Physique Baseline:** 5 visual SVG silhouette cards (`lean_slender`, `average_untrained`, `athletic_active`, `broad_higher_bf`, `muscular`).
3. **Target Physique Goal:** `Lean & Defined (Fat Loss)`, `Athletic Recomposition`, `Lean Hypertrophy (Muscle Gain)`, `Strength & Power`, or `Endurance & Conditioning`.
4. **Equipment & Training Modality:** `Full Commercial Gym`, `Home Dumbbells / Bench / Bands`, `Pure Bodyweight / Calisthenics`, `Cardio & Running / Cycling`, or `Hybrid`, weekly training days (`2–6` days/week), and granular equipment chips (`barbell`, `dumbbell`, `kettlebells`, `cable`, `machine`, `bench`, `pull_up_bar`, `dip_bars`, `bands`, `cardio_machine`; `bodyweight` always preserved).
5. **Dietary Preferences & Regional Cuisine:** Cuisine style (`Indian & South Asian`, `Mediterranean`, `Western`), dietary pattern (`Omnivore`, `Vegetarian`, `Eggetarian`, `Vegan`, `Pescatarian`), meal frequency (`3–5` meals/day), and comma-separated allergies/exclusions.

### Feature 3: Evidence-Based Curated Diet Plan & Training Journey Engine
All calculations live in pure, unit-tested TypeScript modules (`src/core/nutrition/`, `src/core/training/`):
* **Energy Expenditure Engine (`nutritionEngine.ts`):**
  * Default BMR: **Mifflin-St Jeor (1990)** (`10*kg + 6.25*cm - 5*age + 5` male / `- 161` female).
  * Measured Lean-Mass Option: **Katch-McArdle** (`370 + 21.6 * LBM_kg`) when measured body fat % is supplied.
  * TDEE confidence band rounded to the nearest `50 kcal`, plus 3-week empirical calibration (`±100 kcal`) driven by observed weekly weight trend.
* **Goal-Specific Calorie & Macro Rules:**
  * **Fat Loss:** Lean-mass-sparing target `0.5% to 0.7%` body weight/week (safe deficit cap); Protein `1.9 to 2.6 g/kg BW` (or `2.3 to 3.1 g/kg LBM` when BF% known); Fats `>=0.7 g/kg` floor (~20–25% kcal); remaining calories to carbs.
  * **Lean Hypertrophy:** Conservative surplus `+250 to +400 kcal/day`; Protein `1.6 to 2.2 g/kg BW/day`; Fats `20–30% kcal`.
  * **Body Recomposition:** Slight deficit (`~100 to 200 kcal`) or maintenance with `1.8 to 2.2 g/kg BW` protein.
  * **Periodic Refeeds / Diet Breaks:** Suggest a 1-week maintenance diet break after `8–10` continuous deficit weeks or during a `14+ day` plateau paired with elevated hunger (`>= 4/5`).
* **Regional Meal Planner & 1-Click Swaps (`mealPlanner.ts`):** Generates `3–5` structured meal slots tailored to regional cuisine, dietary pattern, and allergy exclusions, with deterministic per-slot `Swap Meal` cycling that preserves slot calorie/macro targets.
* **Curated Training Journey (`trainingEngine.ts`):** Multi-day split (`2–6` days/week) matched strictly to selected modality and owned equipment using ONLY bundled `free-exercise-db` records.

### Feature 4: Daily Training Logger, Live Session Runner & Consistency Telemetry
* **Daily Logger (`DailyLogger.tsx` & `TodaysFocusBar.tsx`):** Log morning weight, sleep hours, exercises (prefilled from split day or searched from equipment-matched catalog), cardio duration/modality, diet adherence (`0–100%`), hydration, and subjective sliders (`Hunger`, `Energy/Readiness`, `Soreness` 1–5).
* **Live Workout Session Runner (`WorkoutSessionRunner.tsx`, `/workout`):** Step-by-step set checkoff with prefilled progressive targets from exercise history, automatic rest timer with Web Audio gentle chime + mute toggle, and live PR badge detection (`prTracker.ts`).
* **12-Week Consistency Grid & Milestone Stamps (`milestones.ts`):** 84-day stimulus heatmap (`cells.length === 84`) and milestone badges (`First PR`, streak & volume milestones).

### Feature 5: Deterministic Weekly Adaptation Digest ("What Is Changing Inside & Out")
* Pure state machine (`weeklyDigest.ts`) keyed by `(weekNumber, goal, modality, adherencePct, weightChangeWeekKg, avgHunger, consecutiveHighHungerDays, plateauDays, weeklySetsTotal)` with peer-reviewed citations, source tooltips, and an explicit non-medical educational disclaimer:
  * **Weeks 1–2 (Fluid, Neural & Acute Appetite Phase):** Glycogen (~500 g binding 3–4 g water/g causing `±1.0 to 2.5 kg` scale shifts), plasma volume expansion (10–14 days), acute post-workout appetite signaling (Schubert et al., 2014), neural recruitment & firing rate (`+3.3 ± 2.5 pps`), and transient post-exercise edema.
  * **Weeks 3–6 (Damage Attenuation & Endocrine Drift):** Repeated-bout attenuation shifting MyoPS into true structural hypertrophy (Damas et al., 2016), mitochondrial network remodeling by week 6, and chronic deficit leptin/ghrelin drift (`avgHunger >= 4/5` caution).
  * **Weeks 7–12+ (Visible Hypertrophy & Metabolic Adaptation):** Cumulative myofibrillar growth and adipose reduction, movement efficiency & adaptive thermogenesis / NEAT drift, modest RHR reduction, and 14-day plateau diet break guidance.

### Feature 6: Animated Joint-Anchored Physique Projection, Guided Tour & Local Backup
* **Biomechanical Rig (`skeletalRig.ts`, `bezierPathBuilder.ts`, `physiologyEngine.ts`, `exerciseMapper.ts`, `PhysiqueRigSvg.tsx`):** ANSUR II / Winter (2009) Male & Female Anterior and Posterior vector rigs (`viewBox="0 0 360 720"`, `1 M + 38 C + Z` topology parity per `L-006`) with invariant skeletal anchors (`0.000 px` joint drift), rigid-link glenohumeral abduction & inner-thigh midline corridor solvers, open-cuff articulated 5-digit hands and arched feet, mineral depth gradients, and 9 `<clipPath>`-bounded subsurface contour strokes scaled by leanness and regional muscularity (`L-009`).
* **Interactive Controls (`PhysiqueVisualizer.tsx`):** Continuous Week `0–24` scrubber (`step={0.25}`), `Play Journey` animation (`prefers-reduced-motion` disabled/instant), `Front / Back` view toggle, `Day-1 Ghost` overlay vs. `Side-by-Side` comparison, `Novice | Intermediate | Advanced` training age toggle, tabular Regional Shape Attribution panel with exercise drivers and hover highlighting, cold-start planned-split projection, and non-medical educational transparency note.
* **Guided Welcome, Tour & Backup:** Two-path `WelcomeGate`, `AppShell` Demo Mode banner, 6-step `SpotlightTour` with Replay trigger, and `ProfileSettingsDrawer` for JSON export/import and full local reset.

---

## 3. Edge Cases & Input Validation Rules

### Input Validation & Clamping Rules
* **Age:** `13` to `100` years.
* **Weight:** `30` to `250` kg (`66` to `551` lb in imperial, internally stored as `kg` and rounded cleanly at display boundaries `L-004`).
* **Height:** `120` to `230` cm (or `4–7 ft` / `0–11 in`).
* **Body Fat % (optional):** `5%` to `55%`.
* **Activity Multiplier:** `1.25` to `1.72` (validated `1.2–1.9`).
* **Days per Week:** `2` to `6`; **Meals per Day:** `3` to `5`.
* **Subjective Sliders:** `Hunger`, `Energy`, `Soreness` strictly `1–5`; `Diet Adherence` `0–100%`; `Sleep` `2–14` hours.
* **Numeric Input Editing Rule (`L-010`):** Controlled numeric fields MUST permit empty string / partial intermediate input during typing (especially on mobile keyboards and backspace) and apply min/max clamping only on `onBlur` or submit.

### Domain & Runtime Edge Cases
* **Unit Toggling (`L-004`):** Switching Metric/Imperial must never mutate canonical `weightKg` or `heightCm` unless the user edits the value.
* **Demo Mode Isolation:** Logging workouts or meals in `demo` mode updates React state for previewing without overwriting saved personal IndexedDB logs; switching to "Enter My Own Details" restores personal logs cleanly.
* **Zero-Equipment / Calisthenics Filtering:** Exercises must gracefully fall back to `bodyweight` / `bands` without throwing or returning barbell/machine items.
* **JSON Backup Import:** Invalid JSON or malformed backup payloads must reject cleanly with an accessible inline `role="status"` error without corrupting stored state.
* **Reduced Motion:** `prefers-reduced-motion: reduce` disables continuous breathing loops, autoplay scrubbing, and spring durations (`<= 10ms`).

---

## 4. `grill-me` Interrogation Queue (Open Decisions for V1.5 Polish)

1. **Numeric Input Draft Refactor (`L-010`):** Resolved — all numeric inputs across `OnboardingWizard`, `DailyLogger`, `TodaysFocusBar`, `MuscleDrawer`, and `WorkoutSessionRunner` now share `<NumericField>` with `inputMode="decimal"` / `"numeric"`, raw string drafts, and non-destructive `onBlur` / submit validation.
2. **Regional Physique Morph Granularity:** Resolved — Track B replaced coarse `upperLoadBias`/`lowerLoadBias` scalars with a 5-stage, 14-region sports-science engine (`src/core/physique/physiologyEngine.ts` + `exerciseMapper.ts`) driving ANSUR II joint-anchored Anterior/Posterior cubic-Bézier silhouettes in `0 0 360 720` space.
3. **Mobile Anatomy Callout Placement (`390px`):** On narrow viewports, does the bottom specimen micro-label overlap the feet of the exploded figure, and should it dock below the SVG frame on `< 640px` screens?
4. **Spec Kit Constitution Population:** `.specify/memory/constitution.md` is still an unfilled template. Should we populate `.specify/memory/constitution.md` from `AGENTS.md` + `SPEC.md` in a follow-up `/speckit.constitution` pass?
