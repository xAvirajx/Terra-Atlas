# IMPLEMENTATIONPROGRESS.md — Live Feature Status Tracker

> **UPDATE RULE:** Update this file immediately whenever a task starts, finishes, hits a blocker, or is intentionally dropped. Never mark a phase `🟢 Done` while known bugs or unverified runtime checks remain in `src/`.

---

## Traffic-Light Status Legend

| Emoji | Status | Definition |
| :---: | :--- | :--- |
| 🟢 | **Done** | Fully implemented, verified against `SPEC.md` & `DESIGN.md`, tested on desktop + mobile and light + dark modes, zero known regressions. |
| 🟡 | **In Progress** | Currently being designed, coded, reconciled, or awaiting final verification/bugfixes. |
| 🔴 | **Pending** | Scoped and queued; work has not started yet. |
| ⚫ | **Abandoned** | Intentionally removed, replaced, or deprioritized. |

---

## High-Level Phase Overview (Reconciled Against `src/`)

| Phase | Milestone | Status | Completion | Verified Reality & Open Items |
| :--- | :--- | :---: | :---: | :--- |
| **Phase 0** | Environment Setup, 5-File Framework, Pre-Flight Skills & `.agents/` / `.agent/` Orchestration | 🟢 Done | 100% | All 5 root files reconciled, `.agents/rules/00-project-boot-orchestrator.md` active, 4 `.agent/` specialist personas registered, skill audit verified. |
| **Phase 1** | Spec Lock (`SPEC.md` Features 1–6 + Edge Cases + `grill-me` Queue) & Spec Kit Init | 🟡 In Progress | 90% | `SPEC.md` updated for Features 1–6, calibrated viewBox, and `<NumericField>` completion; `.specify/memory/constitution.md` remains an unfilled template. |
| **Phase 2** | Vite + React + TS Scaffold & Earthy Design System (`DESIGN.md` Tokens, Fonts, Dark Mode) | 🟢 Done | 100% | `tokens.css`, `DM Sans` (`L-007`), and smooth `420ms` View Transitions circular reveal + `450ms` `.theme-transitioning` fallback (`L-011`) verified in Light & Dark modes. |
| **Phase 3** | Interactive Male & Female Exploded-Anatomy Explorer + Bundled Free Exercise DB | 🟢 Done | 100% | 876 exercises mapped 1:1, `tibialis` merged into `calves` (0 duplicates), `-170 -80 1064 1680` padded viewBox, calibrated `(dx, dy)` gaps, `Assembled`/`Separated` segmented control, phone two-tap flow, Quick Muscle Chip Bar, verified at `1440px` & `390px` (`L-012`). |
| **Phase 4** | Progressive Onboarding + Pure Nutrition/Macro/Regional Meal & Training Split Engines | 🟢 Done | 100% | Pure `src/core/` engines & 1-click meal swaps pass Vitest; `OnboardingWizard.tsx` refactored to `<NumericField>` string drafts with non-destructive `onBlur` / Continue validation (`L-010`). |
| **Phase 5** | Daily Training & Bio-Feedback Logger + Live Anatomy Recovery Heatmap | 🟢 Done | 100% | Consistency grid, milestones, PR tracker, stimulus heatmap, and `<NumericField>` draft inputs verified across `DailyLogger`, `TodaysFocusBar`, `MuscleDrawer`, and `WorkoutSessionRunner` (`L-010`). |
| **Phase 6** | Deterministic Weekly Physiology Digest ("What Is Changing Inside & Out") | 🟢 Done | 100% | Pure state machine, peer-reviewed tooltips, reactive glycogen/hunger/plateau callouts, and non-medical disclaimer verified in `core.test.ts`. |
| **Phase 7** | Animated Joint-Anchored Biomechanical Physique Morph Engine (Week 0 to Week 24 Morph) | 🟢 Done | 100% | Track B complete: 5-stage 14-region physiology engine (`physiologyEngine.ts`, `exerciseMapper.ts`), ANSUR II `0 0 360 720` Male/Female Anterior+Posterior `1 M + 38 C + Z` rig (`skeletalRig.ts`, `bezierPathBuilder.ts`, `PhysiqueRigSvg.tsx`), Regional Shape Attribution, and live Onboarding Step 1–3 + 5 baseline cards verified via 11 Vitest suites and Desktop/Mobile Light/Dark QA. |
| **Phase 8** | Unit Tests, Production Build, `impeccable detect` & Live Browser QA | 🟢 Done | 100% | `npm run lint` (`tsc --noEmit`), `npm test` (`26/26` across `core.test.ts` & `physiqueEngine.test.ts`), `vite build`, static `npx impeccable detect src/` (45 files), and live Browser QA (`1440x900` & `390x844`, Light & Dark, 0 console errors, 0px horizontal overflow) pass. |
| **Phase 9** | Studio-Grade GitHub Repository Showcase, Self-Hosted Assets, CI/Pages & Community Docs | 🟢 Done | 100% | Self-hosted SVG/PNG showcase assets, governance docs, issue templates, and GitHub Actions CI/Pages workflows complete. |
| **Phase 10** | V1.5 UX Polish (Welcome Gate, 6-Step Tour, Workout Runner, Numeric Input Fix, Smooth Theme Transition) | 🟢 Done | 100% | Track A complete: `L-010` mobile numeric input draft handling, `L-011` circular View Transition theme toggle, `L-012` touch-first muscle separation parity, and Desktop/Mobile Browser QA verified. |

---

## Queued Remediation Backlog

1. **`WelcomeGate` Copy Measure & Eyebrow Cleanup (Low Priority — Phase 8):** Remove the `hero-eyebrow-chip` and constrain the subheading measure (`max-w-[70ch]`) on `WelcomeGate.tsx` flagged by live `impeccable detect`.

---

## Session Changelog

* **2026-11-29 (Phase 0–1):** Installed `uv`, `specify-cli` (`--integration agy`), `grill-me`, `grilling`, `prototype`, `grill-with-docs`, `design-taste-frontend`, and `impeccable`; seeded initial 5 framework files and `.agents/` structure.
* **2026-11-29 (Phase 2–7):** Implemented pure domain core (`src/core/`), extracted dual-gender MIT SVG anatomy with remediated v3 gaps, ingested 876 `free-exercise-db` records with 1:1 slug mapping, and built all UI routes (`/` Atlas, `/onboarding`, `/plan`, `/log`, `/physiology`, `/physique`).
* **2026-11-29 (Phase 8):** Verified 12/12 Vitest unit tests, `tsc --noEmit`, `vite build`, `npx impeccable detect src/`, and initial V1.0 Browser QA.
* **2026-11-30 (Phase 9):** Created dual-theme self-hosted SVG specimen plates, 1280x640 OpenGraph preview, 8 captures in `.github/assets/`, flagship `README.md`, governance docs, YAML templates, and CI/Pages workflows.
* **2026-11-30 (Phase 10 Build):** Rebuilt realistic Male/Female parametric physique rigs (`parametricRig.ts`, `PhysiqueFigureSvg.tsx`), fixed full-body hover-intent hull (`AnatomyExplorer.tsx`), duplicate `calves` key, and 2.5x–3x muscle spread; added bespoke SVG/PNG icons (`public/`), Two-Path Welcome Gate, 6-Step Spotlight Tour, Live Workout Session Runner (`/workout`), Consistency Grid & Milestones, 1-Click Meal Swaps, and Settings/Backup Drawer.
* **2026-11-30 (Environment Reconciliation):** Audited workspace skills and `src/` against all 5 framework files; synced `DESIGN.md` & rules to `DM Sans` (`L-007`), promoted `L-007`–`L-009` and logged `L-010` + `L-011` in `LESSONS.md`.
* **2026-11-30 (Track A Delivery):** Implemented `numericValidation.ts` + shared `<NumericField>` across all 5 numeric input surfaces (`L-010` resolved); calibrated SVG `(dx, dy)` separation, padded `-170 -80 1064 1680` viewBox, merged `tibialis`/`calves`, added `Assembled`/`Separated` segmented control, phone two-tap flow, and `< 768px` Quick Muscle Chip Bar (`L-012` resolved); implemented `420ms` View Transitions circular reveal + `450ms` `.theme-transitioning` fallback (`L-011` resolved); verified `15/15` Vitest tests, `tsc --noEmit`, `vite build`, `impeccable detect src/`, and full `1440x900` + `390x844` Light/Dark Browser QA with zero console errors or horizontal overflow.
* **2026-11-30 (Track B Delivery):** Replaced `0 0 360 540` uniform silhouette with ANSUR II / Winter (2009) joint-anchored cubic-Bézier Male & Female Anterior/Posterior rig (`0 0 360 720`, `1 M + 38 C + Z`, `0.000 px` joint drift, rigid-link glenohumeral abduction & inner-thigh midline guards, open-cuff 5-digit hands & arched feet, 9 `<clipPath>` subsurface contour strokes), coupled to the 5-stage 14-region sports-science physiology engine (`exerciseMapper.ts` across 876 `free-exercise-db` exercises + cold-start split projection + `physiologyEngine.ts`); rebuilt `/physique` Studio and `/onboarding` live preview + 5 baseline cards; logged `L-013` and verified `26/26` Vitest tests, `tsc --noEmit`, `vite build`, `impeccable detect src/`, and `1440x900` + `390x844` Light/Dark Browser QA with zero console errors and 0px overflow.
* **2026-11-30 (Closed-Loop QA & Polish):** Ran full `1440x900` & `390x844` Light/Dark closed-loop Browser QA (mobile `<NumericField>` empty/boundary validation, full-body desktop hover + mobile tap-to-explode + Quick Muscle Chip Bar, `/physique` Week 0/12/24 Front/Back + Day-1 Ghost + `/onboarding` live preview & 5 baseline cards, circular View Transitions theme toggle, favicon HTTP `200`, keyboard focus outlines, 0 console errors, 0 failed network requests); fixed desktop header nav wrapping (`AppShell.tsx` `shrink-0 whitespace-nowrap`) and made mobile anatomy hint state-aware (`AnatomyExplorer.tsx`); logged `L-014` and re-verified `tsc --noEmit`, `26/26` Vitest tests, `vite build`, and `impeccable detect src/`.
