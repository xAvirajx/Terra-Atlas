# Changelog

All notable changes to Terra Atlas are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Repository documentation suite (`README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CHANGELOG.md`, `LICENSE`) and visual README assets.

## [1.0.0] - 2026-11-29

### Added
- **Interactive Dual-Gender Anatomy Atlas (`/`):**
  - Ported and remediated MIT-licensed `react-native-body-highlighter` (v3.2.0) geometry via `scripts/extract-anatomy.mjs` into `src/core/anatomy/anatomyData.generated.json` using a canonical `724x1448` viewBox.
  - Added posterior `lats` / `middle-back` split, `abductors`, and female posterior head and ankle outline paths across 19 interactive muscle groups (`InteractiveMuscleId`).
  - Implemented decoupled static hit-test SVG layer with ~200ms hover-exit hysteresis, calibrated radial `(dx, dy)` separation vectors, explicit "Separate / Assemble Muscles" toggle, full keyboard navigation (`Tab`, `Enter`, `Escape`), and `prefers-reduced-motion` compliance.
  - Added `MuscleDrawer` side/bottom sheet with anatomical brief (`src/core/anatomy/muscleKnowledge.ts`), equipment-filtered exercise list, and quick workout logging.
- **Bundled Exercise Catalog (`src/core/exercises/exerciseCatalog.ts`):**
  - Ingested 876 public-domain exercises from `yuhonas/free-exercise-db` (`scripts/ingest-exercises.mjs` -> `src/data/exercises.generated.json`) with deterministic 1:1 `InteractiveMuscleId` slug mapping.
- **Onboarding & Canonical Units (`/onboarding`, `src/core/units/units.ts`):**
  - Built 5-step biometric, baseline physique, goal, modality/equipment, and dietary preference intake with persistent visible labels and internal SI persistence (`kg`, `cm`).
- **Nutrition & Training Engines (`/plan`):**
  - Implemented pure zero-DOM calculations in `src/core/nutrition/nutritionEngine.ts` supporting Mifflin-St Jeor (1990) and Katch-McArdle BMR, 50 kcal-rounded TDEE bands, macro floors, 3-week calibration guidance, and maintenance diet break prompts.
  - Implemented regional meal planning (`src/core/nutrition/mealPlanner.ts`) for Indian/South Asian, Mediterranean, and Western cuisines across 3 to 5 meals/day, 5 dietary patterns, and allergy exclusions.
  - Implemented training split generation (`src/core/training/trainingEngine.ts`) across Commercial Gym, Home Dumbbells/Bands, Calisthenics, Cardio, and Hybrid modalities.
- **Daily Logger & Live Recovery Heatmap (`/log`, `src/core/physiology/stimulusTracker.ts`):**
  - Added workout set/rep/load logging, body weight, hydration, diet adherence, sleep, hunger, energy, and soreness tracking linked directly to the Anatomy Explorer recovery heatmap (`Fresh`, `Trained Today`, `Recovering`).
- **Deterministic Weekly Physiology Digest (`/physiology`, `src/core/physiology/weeklyDigest.ts`):**
  - Added multi-phase internal and physical change summaries grounded in Schubert et al. (2014), Damas et al. (2016), HERITAGE Family Study / Morton et al. (2018), and ISSN Position Stand (2026) ranges, with non-medical educational disclaimer.
- **Parametric Physique Morph Visualizer (`/physique`, `src/core/physique/parametricRig.ts`):**
  - Implemented Week 0 to Week 24 matched-point closed SVG contour interpolation for Male and Female figures with timeline scrubber, Play/Pause, and Day-1 ghost overlay.
- **Local-First Persistence & Earthy Design System (`src/core/storage/db.ts`, `src/styles/tokens.css`):**
  - Implemented IndexedDB (`terra_atlas_db`) + `localStorage` fallback with JSON export/import (`exportAtlasJson`, `importAtlasJson`).
  - Applied WCAG-verified Light (Travertine & Terracotta) and Dark (Volcanic Basalt & Ochre) token themes with mineral paper grain overlay.
- **Verification:**
  - Added unit test suite (`src/core/__tests__/core.test.ts`), TypeScript typecheck (`tsc --noEmit`), Vite production build (`tsc -b && vite build`), and anti-slop detection (`npx impeccable detect src/`).
