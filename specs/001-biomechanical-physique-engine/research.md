# Phase 0 Research: Biomechanical Physique Morph Engine & Joint-Anchored Rig

**Feature**: Track B — Exercise-Driven, Joint-Anchored Biomechanical Physique Morph Engine  
**Date**: 2026-11-30  
**Sources Audited**: Attached Gemini Deep Research Specification, `src/data/exercises.generated.json` (876 records), `src/core/physique/parametricRig.ts`, `src/core/nutrition/nutritionEngine.ts`, `src/core/training/trainingEngine.ts`, `SPEC.md`, `DESIGN.md`, `LESSONS.md`.

---

## 1. Rendering Architecture Decision

- **Decision:** **Option 1 — Joint-Anchored Piecewise Cubic-Bézier Muscle-Belly Warping** in pure TypeScript + native SVG (`viewBox="0 0 360 720"`).
- **Rationale:**
  - Zero external runtime bundle overhead (`0 KB` added vs. `~135–185 KB` gzipped for `three` before mesh payloads).
  - Direct 1:1 parametric binding from all 14 regional hypertrophy scores and 5 regional adipose deltas to specific outward-normal Bézier control handles above locked bony pins.
  - Native `<svg>` hairline strokes, mineral gradients, `<clipPath>` subsurface shading, and seamless Light/Dark CSS custom property transitions (`L-011`).
  - Fully unit-testable in Vitest for mathematical invariants (`0.000 px` bone drift, `0.000000 px` bone-length error, corridor clearances, and `1 M + 38 C` topology parity per `L-006`).
- **Alternatives Considered & Rejected:**
  - *Option 2 (Pre-Baked Multi-Target 2D Blendshapes):* Requires Blender + MPFB2 offline authoring pipeline and softens isolated regional muscle changes (e.g., upper vs. lower pecs or VMO vs. glutes) inside macro blend targets.
  - *Option 3 (Three.js / WebGL Toon Mesh):* Heavy runtime payload, plastic 3D mannequin aesthetic conflicting with `DESIGN.md`'s matte ink-on-linen studio aesthetic, and fragile binary `.glb` morph-target authoring.

## 2. Open-Source Asset & Licensing Audit

| Asset / Source | License | Role in Terra Atlas | Verdict |
| :--- | :--- | :--- | :--- |
| `yuhonas/free-exercise-db` | The Unlicense (Public Domain) | 876 bundled exercises in `src/data/exercises.generated.json` | **Approved** (local JSON, zero hotlinking) |
| ANSUR II (`NATICK/TR-15/007`) | Publicly Released U.S. Army Data | 50th-percentile male (`n=4,082`, `175.5 cm`) & female (`n=1,986`, `162.6 cm`) vertical & skeletal breadth landmarks | **Approved** (embedded constants `<1 KB`) |
| Drillis & Contini (1966) / Winter (2009) | Academic Anthropometric Ratios | Ankle height (`0.039H`) and chin height (`0.870H`) where ANSUR II explorer excerpt omitted landmarks | **Approved** |
| Gallagher et al. (2000) & ACE Bands | Published Clinical Standards | Civilian baseline BF% bands (`8–20%` male, `21–33%` female) decoupling civilian adiposity from active-duty Army norms | **Approved** |
| MakeHuman / MPFB2 | CC0 1.0 (exported static geometry) | Optional offline visual reference only (`0 KB` runtime) | Optional QA reference |
| SMPL / SMPL-X / STAR / SKEL | Non-Commercial Research Only | Statistical 3D meshes | **Strictly Prohibited** |
| Z-Anatomy / BodyParts3D | CC BY-SA 4.0 / 2.1 JP | Male-only ShareAlike copyleft atlas | **Avoided** |

## 3. Audit of `src/data/exercises.generated.json` (876 Records)

Direct inspection of `src/data/exercises.generated.json` surfaced critical metadata realities that `exerciseMapper.ts` must handle deterministically:

1. **Category distribution (`876` total):** `strength: 584`, `stretching: 123`, `plyometrics: 61`, `powerlifting: 38`, `olympic weightlifting: 35`, `strongman: 21`, `cardio: 14`.
   - `stretching` (123 records, plus `force === 'static'` stretches) must return `0.0` hypertrophy sets so mobility stretches never inflate muscle growth projections.
   - `cardio` (14 records: `Bicycling`, `Bicycling, Stationary`, `Elliptical Trainer`, `Jogging, Treadmill`, `Prowler Sprint`, `Recumbent Bike`, `Rope Jumping`, `Rowing, Stationary`, `Running, Treadmill`, `Skating`, `Stairmaster`, `Step Mill`, `Trail Running/Walking`, `Walking, Treadmill`) must route exclusively to `cardioMinutesPerWeek` and `cardioMode` (`running` / `cycling` / `other`) with `0.0` hypertrophy sets.
2. **Nullable fields:** `87` exercises have `mechanic: null` (`34` with `rawSecondaryMuscles.length >= 2` -> infer `'compound'`); `30` have `force: null`.
3. **Shoulder sub-routing nuances (`129` primary `shoulders` records):**
   - Cable/low-pulley lateral raises (`Cable_Seated_Lateral_Raise`, `Bent_Over_Low-Pulley_Side_Lateral`) are tagged `force: "pull"` in `free-exercise-db`, while dumbbell lateral raises are tagged `force: "push"`. Matching rear-delt regex first (`rear|reverse.*(fly|delt)|face pull|band pull[- ]apart|bent[- ]over.*(raise|fly)|back flyes|external rotation`), then lateral-delt regex (`lateral|side raise|upright.*row|power partials|scaption`) independent of `force` ensures 100% accurate routing.
   - Overhead presses (`Standing Dumbbell Press`, `Seated Dumbbell Press`, `Kettlebell Seated Press`, `See-Saw Press`, `Clean and Press`, `Log Lift`, etc.) do not always contain the literal substring `"overhead"`, so regex must cover `(overhead|military|shoulder press|arnold|pike push|handstand|bradford|kettlebell.*press|see-saw press|clean and (press|jerk)|log lift|(standing|seated|dumbbell).*press)` or `force === 'push' && mechanic === 'compound'`.
4. **Chest angle separation (`84` primary `chest` records):**
   - `Incline Push-Up` elevates the hands (sternal/lower-pec mechanics), whereas `Decline Push-Up` and `Push-Ups With Feet Elevated` elevate the feet (clavicular/upper-pec mechanics). The upper-pec regex must match `incline.*(bench|press|fly|chest)|clavicular|decline push[- ]up|feet elevated` without falsely matching hands-elevated `incline push-up`.
5. **Lower Back & Hinges (`27` primary `lower back` records):**
   - `Barbell Deadlift`, `Axle Deadlift`, `Deficit Deadlift`, `Deadlift with Bands`, `Deadlift with Chains`, and `Hyperextensions` carry `rawPrimaryMuscles: ['lower back']`. Routing `lower back` hinge movements (`deadlift|rdl|romanian|good morning|hyperextension|swing|clean|snatch`) into the Hip Hinge & Posterior Chain family (`hamstrings` primary / `glutes`, `neckTraps`, `forearms`, `coreObliques` secondary) prevents deadlifts from disappearing into core-only volume.
6. **Raw vs. Mapped Muscle Slugs:**
   - `ExerciseRecord` in Terra Atlas carries `rawPrimaryMuscles` / `rawSecondaryMuscles` (raw `free-exercise-db` strings) alongside Terra Atlas `primaryMuscles` / `secondaryMuscles`, whereas `LoggedExerciseEntry` stores `exerciseId` + Terra Atlas `InteractiveMuscleId[]`. `exerciseMapper.ts` will accept raw `FreeExerciseRecord`, normalized `ExerciseRecord`, and `LoggedExerciseEntry` (looking up full metadata via `getExerciseById(exerciseId)` first and falling back cleanly on custom entries).

## 4. Literature Parameters & Verification

All Section 2 formulas and Section 4 benchmark persona tables (`P1`, `P2`, `P3`, `P4M`, `P4F`) were verified numerically to `< 0.001` discrepancy:
- **Volume dose-response:** Pelland et al. (2026) fractional set counting (`1.0` primary, `0.5` secondary), square-root diminishing returns `S_vol(V_r)` bounded by training-age-shifted RP volume landmarks (`0.75` novice, `1.00` intermediate, `1.20` advanced; `MV >= 1, MAV >= 8, MRV >= 14`).
- **Effort, age, protein, sex, modality, endurance interference:** Robinson et al. (2024) / Refalo et al. (2023, 2024) RIR curve; Peterson et al. (2011) / Ahtiainen et al. (2016) age curve; Morton et al. (2018) / Helms et al. (2014) protein curve; Refalo et al. (2025) / Roberts et al. (2020) sex scaling (`f_scale`); Schumann et al. (2022) lower-body running (`>90 min/wk`) and cycling (`>150 min/wk`) interference.
- **Phased tissue kinetics:** Damas et al. (2016) early-damage lag (`k_myo`), Nygren et al. (2001) / Hall et al. (2011) intracellular glycogen-water kinetics (`k_glyc`, `0.48 kg M / 0.34 kg F` scaled proportionally by `glycBase / 0.026`), and neural posture tone (`k_neural`).
- **Energy balance & adipose partitioning:** Hall et al. (2011) 7,700 kcal/kg proxy with 12% adaptive thermogenesis asymptote (`tau = 8 weeks`), Garthe et al. (2011) / Murphy & Koehler (2022) / Barakat et al. (2020) `f_energy`, Weinheimer et al. (2010) / Willis et al. (2012) non-RT catabolism, and Karastergiou et al. (2012) / Kuk & Ross (2009) / Chaston & Dixon (2008) Android vs. Gynoid adipose weights.
- **Note on Benchmark P3:** Persona 3 (`Female Interm, Glute/Lower + Calisthenics Cut`) evaluates with `modality: 'hybrid'` (`hyper_eff = 0.96`, `lower_cap = 0.97`, `posture_tone = 1.10`) and `Vr >= 4` threshold on `glycWeight` (`1.0` vs. `0.30`), matching every single cell in Section 4 within `±0.001`.
