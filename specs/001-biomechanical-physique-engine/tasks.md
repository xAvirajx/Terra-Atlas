# Tasks: Track B — Exercise-Driven, Joint-Anchored Biomechanical Physique Morph Engine

**Feature**: `001-biomechanical-physique-engine`  
**Input**: `specs/001-biomechanical-physique-engine/plan.md`, `research.md`, `data-model.md`, `contracts/physique-contracts.ts`

---

## Phase 1: Setup & Domain Contracts

- [X] T001 Add optional `trainingAge` to `UserProfile` in `src/core/types/domain.ts` and semantic `--physique-*` studio tokens in `src/styles/tokens.css`
- [X] T002 Create Pillar A & Pillar B TypeScript contracts in `src/core/physique/types.ts`

## Phase 2: Pure Exercise-to-Morphology Physiology Engine (`src/core/physique/`)

- [X] T003 [P] Implement 14-region RP landmarks, TA/Modality configs, 10 onboarding presets, ANSUR II ratios, and adipose weights in `src/core/physique/constants.ts`
- [X] T004 Implement two-stage 876-exercise classifier (`buildStimulusMap`) and cold-start split adapter (`projectSplitToWeeklyExercises`) in `src/core/physique/exerciseMapper.ts`
- [X] T005 Implement 5-stage deterministic simulation (`simulatePhysique`), Terra Atlas profile/log adapter (`buildPhysiqueInputFromProfile`), and regional shape attribution (`computeRegionalBreakdown`) in `src/core/physique/physiologyEngine.ts`

## Phase 3: Joint-Anchored Cubic-Bézier Rig (`src/core/physique/`)

- [X] T006 Implement `buildSkeletalFrame` and `solveRigGeometry` (adipose curve, outward displacements, rigid-link glenohumeral abduction solver, inner-thigh corridor guard, subsurface opacities) in `src/core/physique/skeletalRig.ts`
- [X] T007 Implement locked-topology `1 M + 38 C + Z` body contour, open-cuff articulated 5-digit hands & arched feet, 9 subsurface contour strokes, region highlight masks, and Day-1 ghost path in `src/core/physique/bezierPathBuilder.ts`
- [X] T008 Refactor `src/core/physique/parametricRig.ts` into a clean bridge/adapter for `PhysiqueVisualizer` and `OnboardingWizard`

## Phase 4: Vitest Regression & Benchmark Suite

- [X] T009 Write `src/core/physique/__tests__/physiqueEngine.test.ts` covering all 5 Section 4 benchmark personas (`±0.002`), 5 mandatory guards, 876-exercise sweep, cold-start, missed weeks, bone invariance (`0.000 px`), corridor clearances, and `M+38C` topology parity
- [X] T010 Update `src/core/__tests__/core.test.ts` physique rig assertions for canonical `0 0 360 720` space and `M+38C` parity

## Phase 5: Interactive Physique Studio & Onboarding UI (`src/components/`)

- [X] T011 [P] Create stateless 60fps `src/components/physique/PhysiqueRigSvg.tsx` using `--physique-*` CSS tokens and update `src/components/physique/PhysiqueFigureSvg.tsx`
- [X] T012 Upgrade `src/components/physique/PhysiqueVisualizer.tsx` with Week `0–24` scrubber (`step={0.25}`), `Play Journey` (`cubic-bezier(0.22, 1, 0.36, 1)` + `prefers-reduced-motion`), Day-1 Ghost / Side-by-Side toggles, Front/Back toggle, Training Age override, Regional Shape Breakdown Panel, and transparency disclaimer
- [X] T013 Upgrade `src/components/onboarding/OnboardingWizard.tsx` live preview rail (Steps 1–3) and all 5 Step 2 somatotype cards with real-time ANSUR II joint-anchored rendering

## Phase 6: Verification & Framework Sync

- [X] T014 Run `npm test`, `npm run lint`, `npm run build`, `npm run audit:slop`, and live Desktop (`1440x900`) + Mobile (`390x844`) Light/Dark Browser QA
- [X] T015 Update `SPEC.md`, `IMPLEMENTATIONPROGRESS.md`, and `LESSONS.md` with verified status and create `walkthrough.md`
