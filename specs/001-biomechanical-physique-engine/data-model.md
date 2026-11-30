# Phase 1 Data Model: Biomechanical Physique Morph Engine

**Feature**: Track B — Exercise-Driven, Joint-Anchored Biomechanical Physique Morph Engine  
**Date**: 2026-11-30

---

## 1. Core Domain Entities

### 1.1 `AnatomicalRegionId` (14 Regions)
- **Upper (9):** `neckTraps`, `deltoidsLateral`, `deltoidsPosterior`, `pectoralsUpper`, `pectoralsLower`, `lats`, `biceps`, `triceps`, `forearms`
- **Core (1):** `coreObliques`
- **Lower (4):** `glutes`, `quadriceps`, `hamstrings`, `calves`

### 1.2 `AdiposeDepotId` (5 Depots)
- `waist`, `chestBack`, `hipsGlute`, `thighs`, `arms`

### 1.3 `PhysiqueInput`
Complete input contract to `simulatePhysique(input, week)`:
- `sex`: `'male' | 'female'`
- `heightCm`: clamped `[140, 215]`
- `weightKg`: canonical SI body mass (`kg`)
- `ageYears`: clamped `[16, 85]`
- `startingBfPct`: estimated or measured body fat % (`[8, 38]` male / `[16, 45]` female when BMI-derived, or `[5, 55]` when explicitly provided)
- `somatotype`: `'Lean' | 'Average' | 'Athletic' | 'Broad / Higher BF' | 'Muscular'`
- `baseMuscularity`: `[-0.20, +0.75]`
- `trainingAge`: `'novice' | 'intermediate' | 'advanced'`
- `modality`: `'hypertrophy' | 'strength' | 'calisthenics' | 'hybrid' | 'endurance'`
- `dailyCalorieDeltaKcal`: surplus (`+`) or deficit (`-`) vs. TDEE
- `proteinGramsPerKg`: daily dietary protein intake
- `adherenceRatio`: `[0.0, 1.0]`
- `averageRpe`: `[5.0, 10.0]` (`RIR = clamp(10 - averageRpe, 0, 8)`)
- `loadProgressionFactor`: `[0.75, 1.08]`
- `cardioMinutesPerWeek`: `number >= 0`
- `cardioMode`: `'none' | 'running' | 'cycling' | 'other'`
- `stimulusMap`: `ExerciseStimulusMap` (`weeklyFractionalSets`, `regionalQualityBias`, `totalResistanceSets`, plus optional attribution metadata `topContributors` for UI breakdown cards)

### 1.4 `RegionalMorphVector`
Output of `simulatePhysique(input, week)` for `week in [0, 24]`:
- `week`, `projectedWeightKg`, `projectedFfmKg`, `projectedFmKg`, `projectedBfPct`, `deltaFfmKg`, `deltaFmKg`
- `leannessIndex`: `[0.0, 1.0]` driving subsurface anatomical linework
- `postureTone`: `[0.0, 1.15]` driving early Weeks 1–4 neuromuscular bracing
- `regionalMorph`: `Record<AnatomicalRegionId, number>` clamped `[-0.50, +1.00]` (`+22% CSA => +1.00`)
- `regionalCsaPct`: `Record<AnatomicalRegionId, number>` (signed percentage CSA change)
- `adiposeDelta`: `Record<AdiposeDepotId, number>` (Android vs. Gynoid regional deltas)

### 1.5 `SkeletalFrame` & `AnatomicalRigParams`
- `SkeletalFrame`: Immutable ANSUR II + Winter (2009) landmark coordinates in `viewBox="0 0 360 720"`, strictly invariant from `Week 0` to `Week 24` (`0.000 px` drift) for a given `(sex, heightCm)`.
- `AnatomicalRigParams`: Complete SVG render contract (`paths.bodySilhouetteD` `1 M + 38 C + Z`, `paths.day1GhostSilhouetteD` `1 M + 38 C + Z`, `leftHandD`, `rightHandD`, `leftFootD`, `rightFootD`, 9 `subsurfaceStrokes`, `regionHighlightMasks`, `subsurfaceOpacities`, `activeRegionIntensities`, `armPose` with `armTorsoGapPx` & `wristHipGapPx`).

## 2. Terra Atlas Domain Bridge (`UserProfile` & `DailyLogEntry[]`)

| Terra Atlas Field | Engine Mapping | Notes |
| :--- | :--- | :--- |
| `UserProfile.sex` | `PhysiqueInput.sex` | `'male' | 'female'` |
| `UserProfile.heightCm` | `PhysiqueInput.heightCm` | Canonical SI (`cm`) |
| `UserProfile.weightKg` | `PhysiqueInput.weightKg` | Canonical SI (`kg`) |
| `UserProfile.age` | `PhysiqueInput.ageYears` | Clamped `[16, 85]` |
| `UserProfile.baselinePhysique` | `SomatotypePreset` | 1:1 map (`lean_slender -> Lean`, etc.) |
| `UserProfile.bodyFatPercent` | `startingBfPct` | If omitted, derived via Section 5.3 BMI-deviation rule from `(sex, somatotype, heightCm, weightKg)` |
| `UserProfile.trainingAge` *(new optional)* | `PhysiqueInput.trainingAge` | Inferred from `baselinePhysique` when omitted (`muscular -> advanced`, `athletic_active -> intermediate`, else `novice`) |
| `UserProfile.modality` + `goal` | `PhysiqueInput.modality` | `strength_power -> strength`, `calisthenics -> calisthenics`, `cardio -> endurance`, `hybrid -> hybrid`, else `hypertrophy` |
| `NutritionPlan.calorieDelta` & `proteinPerKgBw` | `dailyCalorieDeltaKcal`, `proteinGramsPerKg` | Computed via `computeNutritionPlan(profile)` |
| `DailyLogEntry[]` *(>= 1 logged exercise or cardio)* | `LoggedWeeklyExercise[]` -> `buildStimulusMap` | Aggregates rolling 7-day (or up to 14-day normalized weekly rate) working sets, weighted RPE, adherence %, cardio minutes/mode, and progressive overload trend (`buildExerciseHistoryMap`) |
| `DailyLogEntry[]` *(0 logged workouts — Cold Start)* | `generateTrainingJourney(profile)` | Projects planned split sets (`sets * 1`) + conditioning cardio minutes/week + default `RPE 8.0`, `adherence 0.85`, `loadProgressionFactor 1.00` |
