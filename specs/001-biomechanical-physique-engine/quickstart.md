# Phase 1 Quickstart & Verification Guide

**Feature**: Track B — Exercise-Driven, Joint-Anchored Biomechanical Physique Morph Engine  
**Prerequisites**: Node.js >= 20, npm dependencies installed (`npm install`), local `src/data/exercises.generated.json` (876 records).

---

## 1. Automated Verification Chain (Run After Implementation)

```powershell
# 1. TypeScript strict check
npm run lint

# 2. Pure engine + geometry + regression unit test suite
npm test

# 3. Production Vite build
npm run build

# 4. Anti-slop static audit
npm run audit:slop
```

## 2. Benchmark & Invariant Validation Scenarios

1. **Pillar A Benchmark Parity (`physiqueEngine.test.ts`):**
   - `P1` (Male Novice Upper Bulk), `P2` (Male Novice Lower Recomp), `P3` (Female Interm Hybrid/Glute Cut), `P4M` (Male Runner Cut), `P4F` (Female Runner Cut) at Weeks `0, 4, 8, 12, 24` match the Section 4 reference tables within `±0.002`.
2. **Differentiated Exercise Outcomes:**
   - Upper-emphasis (`P1`) yields `deltoidsLateral > 4.0 * P2.deltoidsLateral` and `pectoralsUpper > pectoralsLower`.
   - Lower-emphasis (`P2`) yields `quadriceps > 1.8 * P1.quadriceps`.
   - High-protein RT cut (`P3`) yields `deltaFfmKg > 0` while non-RT running cuts (`P4M`/`P4F`) yield `deltaFfmKg < -1.5 kg` and negative upper-body morph scores (`< -0.20`).
3. **Cold-Start & Missed Weeks:**
   - With `0` logged workouts, `buildPhysiqueInputFromProfile` projects regional morphology from the user's `generateTrainingJourney(profile)` split without errors.
   - Dropping `adherenceRatio` (missed weeks) smoothly attenuates weekly fractional volume and FFM/FM trajectory without NaNs or abrupt jumps.
4. **Skeletal Invariance & Corridor Clearance (`skeletalRig.ts` + `bezierPathBuilder.ts`):**
   - `0.000 px` joint landmark drift from `Week 0` to `Week 24`.
   - `0.000000 px` humerus and forearm length deviation across all personas, presets, and height bounds (`145–205 cm`).
   - `armTorsoGapPx >= 5`, `wristHipGapPx >= 6`, and `innerThighGap >= 1.5 px` across all 10 onboarding cards (`Male` + `Female` × 5 somatotypes).
   - Strictly identical `1 M + 38 C + Z` command structure between `bodySilhouetteD` and `day1GhostSilhouetteD` (`L-006`).
5. **Browser & Visual QA (Desktop `1440x900` & Mobile `390x844`, Light & Dark):**
   - `/onboarding`: Biometric typing updates the live ANSUR II preview immediately; Step 2 shows 5 distinct Male/Female baseline rigs.
   - `/physique`: Scrub `W0 -> W24`, toggle `Front / Back`, `Day-1 Ghost` / `Side-by-Side`, `Play Journey`, inspect the Regional Shape Breakdown Panel, verify `0` console errors, `0` horizontal overflow, and clean `impeccable detect` results.
