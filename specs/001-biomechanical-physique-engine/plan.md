# Implementation Plan: Track B — Exercise-Driven, Joint-Anchored Biomechanical Physique Morph Engine

**Branch**: `001-biomechanical-physique-engine` | **Date**: 2026-11-30 | **Spec**: [SPEC.md](../../SPEC.md) + Attached Deep Research PDF Specification

## Summary

Replace Terra Atlas's uniform-scaling `0 0 360 540` physique silhouette and coarse `upperLoadBias`/`lowerLoadBias` scalars with **Option 1: Joint-Anchored Piecewise Cubic-Bézier Muscle-Belly Warping** (`viewBox="0 0 360 720"`) built over canonical ANSUR II / Winter (2009) skeletal landmarks, driven by a deterministic **5-stage, 14-region sports-science adaptation engine** connected directly to the bundled 876-exercise `free-exercise-db` catalog (`src/data/exercises.generated.json`), user nutrition targets, and daily workout logs (with cold-start projection from `generateTrainingJourney(profile)`).

## Technical Context

- **Language/Version**: TypeScript `5.8.3` (`strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`) + React `19.1.0`
- **Primary Dependencies**: Zero new runtime dependencies (`motion ^12.15.0`, `lucide-react ^0.511.0`, `react-router-dom ^7.6.1`, Tailwind CSS `^4.1.7` already installed)
- **Storage**: Local-first IndexedDB + `localStorage` (`src/core/storage/db.ts`) with canonical SI units (`kg`, `cm`) per `L-004`
- **Testing**: Vitest `^3.1.4` (`npm test`), `tsc --noEmit` (`npm run lint`), Vite `npm run build`, `impeccable detect` (`npm run audit:slop`), and live Desktop/Mobile Browser QA
- **Target Platform**: Client-side web app (`390x844` mobile & `1440x900` desktop) with framework-agnostic pure logic in `src/core/`
- **Performance Goals**: Sub-millisecond frame math at `60 fps` during continuous `Week 0 -> 24` scrubbing and live onboarding biometric editing
- **Constraints**: `$0` runtime cost, zero paid APIs, zero external 3D/SVG-morph libraries, strict `L-006` matched-point cubic-Bézier topology parity, zero hardcoded off-palette colors (`L-005`), strict `prefers-reduced-motion` support

## Constitution Check

- **Pure Domain Isolation (`AGENTS.md` #1):** All physiology math, exercise classification, skeletal frame generation, and cubic-Bézier path assembly live inside `src/core/physique/` with zero DOM/React imports.
- **Zero Hallucination (`zero-hallucination-physiology.md`):** Uses ONLY bundled public-domain `free-exercise-db` records (`876` exercises), peer-reviewed exercise physiology equations, and explicit educational non-medical disclaimer.
- **SVG Topology & Guardrails (`svg-anatomy-guardrails.md`, `L-006`, `L-009`):** Locked `1 M + 38 C + Z` closed body contour topology across all weeks, sexes, views, and somatotypes; immutable bony anchors (`0.000 px` joint drift); positive arm/torso and inner-thigh clearance guarantees.
- **Design Token Compliance (`earthy-design-tokens.md`, `L-005`, `L-007`, `L-011`):** All studio plate colors and UI controls resolve from `src/styles/tokens.css`, preserving `Bricolage Grotesque` + `DM Sans` + `IBM Plex Mono` (`font-variant-numeric: tabular-nums`), zero em-dashes, and smooth theme transitions.

## Project Structure

### Documentation (this feature)

```text
specs/001-biomechanical-physique-engine/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── physique-contracts.ts
```

### Source Code Layout

```text
src/
├── core/
│   ├── physique/
│   │   ├── types.ts                  [NEW] Pillar A & Pillar B TypeScript contracts
│   │   ├── constants.ts              [NEW] 14-region RP landmarks, TA/Modality configs, 10 onboarding presets, ANSUR II fractions
│   │   ├── exerciseMapper.ts         [NEW] Two-stage 876-exercise classifier + cold-start split adapter
│   │   ├── physiologyEngine.ts       [NEW] 5-stage deterministic simulation (simulatePhysique) + profile/log adapter
│   │   ├── skeletalRig.ts            [NEW] ANSUR II skeletal frame, allometry, adipose curve, abduction & thigh guards, subsurface opacities
│   │   ├── bezierPathBuilder.ts      [NEW] Topology-locked M+38C body path, hands, feet, 9 subsurface strokes, region masks, Day-1 ghost
│   │   ├── parametricRig.ts          [MODIFY] Backwards-compatible facade & onboarding preview bridge
│   │   └── __tests__/
│   │       └── physiqueEngine.test.ts [NEW] Benchmark parity (±0.002), 5 mandatory guards, invariance & clearance tests
│   ├── types/domain.ts               [MODIFY] Add optional trainingAge on UserProfile
│   └── __tests__/core.test.ts        [MODIFY] Align existing rig test to 0 0 360 720 and M+38C topology
├── components/
│   ├── physique/
│   │   ├── PhysiqueRigSvg.tsx        [NEW] Stateless 60fps SVG rig renderer (Light/Dark CSS tokens, Front/Back, Ghost, Washes)
│   │   ├── PhysiqueFigureSvg.tsx     [MODIFY] Adapter/wrapper delegating cleanly to PhysiqueRigSvg
│   │   └── PhysiqueVisualizer.tsx    [MODIFY] Scrubber, Play Journey, Ghost/Side-by-Side, Front/Back, Regional Breakdown Panel
│   └── onboarding/
│       └── OnboardingWizard.tsx      [MODIFY] Live ANSUR II preview + 5 rebuilt somatotype cards
└── styles/
    └── tokens.css                    [MODIFY] Add semantic physique studio SVG palette tokens
```

**Structure Decision**: Keeping the six pure TypeScript engine modules inside `src/core/physique/` preserves `AGENTS.md`'s rule that all pure domain calculations live under `src/core/`, while preserving the exact module decomposition and naming from Section 6.2 of the Deep Research Specification.

## Verification & Open Decisions

See the primary interactive plan artifact (`implementation_plan.md`) for full mathematical equations, segment-by-segment SVG topology tables, and open review items requiring explicit approval before modifying `src/`.
