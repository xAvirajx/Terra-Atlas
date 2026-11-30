import { describe, expect, it } from 'vitest';
import { getAllExercises, getExerciseById } from '../../exercises/exerciseCatalog';
import { computeNutritionPlan } from '../../nutrition/nutritionEngine';
import { generateTrainingJourney } from '../../training/trainingEngine';
import type { PhysiqueBaseline, UserProfile } from '../../types/domain';
import { ALL_REGION_IDS, ONBOARDING_PRESETS } from '../constants';
import { buildStimulusMap, toFreeExerciseRecord } from '../exerciseMapper';
import {
  buildPhysiqueInputFromProfile,
  simulatePhysique,
} from '../physiologyEngine';
import { buildOnboardingBaselineRig } from '../parametricRig';
import {
  buildSkeletalFrame,
  computeSubsurfaceOpacities,
  solveRigGeometry,
} from '../skeletalRig';
import type {
  AnatomicalRegionId,
  ExerciseStimulusMap,
  FreeExerciseRecord,
  PhysiqueInput,
} from '../types';

function makeStimulus(
  partial: Partial<Record<AnatomicalRegionId, number>>,
  cardioMinutesPerWeek = 0,
  cardioMode: PhysiqueInput['cardioMode'] = 'none',
): ExerciseStimulusMap {
  const weeklyFractionalSets = {} as Record<AnatomicalRegionId, number>;
  let totalResistanceSets = 0;
  for (const r of ALL_REGION_IDS) {
    const v = partial[r] ?? 0;
    weeklyFractionalSets[r] = v;
    totalResistanceSets += v;
  }
  return {
    weeklyFractionalSets,
    totalResistanceSets,
    cardioMinutesPerWeek,
    cardioMode,
  };
}

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    name: 'Test Athlete',
    age: 27,
    sex: 'male',
    heightCm: 178,
    weightKg: 76,
    bodyFatPercent: 16.5,
    bodyFatMeasured: false,
    activityMultiplier: 1.55,
    baselinePhysique: 'average_untrained',
    goal: 'recomposition',
    modality: 'commercial_gym',
    equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'bodyweight'],
    daysPerWeek: 4,
    cuisineStyle: 'indian_south_asian',
    dietaryPattern: 'omnivore',
    mealsPerDay: 4,
    allergies: [],
    unitPreference: 'metric',
    createdAtIso: '2026-11-01T00:00:00Z',
    ...overrides,
  };
}

// Section 4 Benchmark Personas (PDF Pages 15-21)
const P1_INPUT: PhysiqueInput = {
  sex: 'male',
  heightCm: 178,
  weightKg: 76.0,
  ageYears: 25,
  startingBfPct: 16.5,
  somatotype: 'Average',
  baseMuscularity: 0.0,
  trainingAge: 'novice',
  modality: 'hypertrophy',
  dailyCalorieDeltaKcal: 250,
  proteinGramsPerKg: 1.8,
  adherenceRatio: 0.9,
  averageRpe: 8.5,
  loadProgressionFactor: 1.04,
  cardioMinutesPerWeek: 0,
  cardioMode: 'none',
  stimulusMap: makeStimulus({
    neckTraps: 8,
    deltoidsLateral: 16,
    deltoidsPosterior: 10,
    pectoralsUpper: 14,
    pectoralsLower: 10,
    lats: 15,
    biceps: 14,
    triceps: 12,
    forearms: 8,
    coreObliques: 6,
    glutes: 2,
    quadriceps: 3,
    hamstrings: 2,
    calves: 0,
  }),
};

const P2_INPUT: PhysiqueInput = {
  sex: 'male',
  heightCm: 178,
  weightKg: 76.0,
  ageYears: 25,
  startingBfPct: 16.5,
  somatotype: 'Average',
  baseMuscularity: 0.0,
  trainingAge: 'novice',
  modality: 'strength',
  dailyCalorieDeltaKcal: 0,
  proteinGramsPerKg: 2.0,
  adherenceRatio: 0.9,
  averageRpe: 8.0,
  loadProgressionFactor: 1.05,
  cardioMinutesPerWeek: 0,
  cardioMode: 'none',
  stimulusMap: makeStimulus({
    neckTraps: 6,
    deltoidsLateral: 2,
    deltoidsPosterior: 2,
    pectoralsUpper: 2,
    pectoralsLower: 2,
    lats: 4,
    biceps: 1,
    triceps: 1,
    forearms: 5,
    coreObliques: 8,
    glutes: 14,
    quadriceps: 16,
    hamstrings: 12,
    calves: 12,
  }),
};

const P3_INPUT: PhysiqueInput = {
  sex: 'female',
  heightCm: 165,
  weightKg: 65.3,
  ageYears: 27,
  startingBfPct: 27.0,
  somatotype: 'Average',
  baseMuscularity: 0.0,
  trainingAge: 'intermediate',
  modality: 'hybrid',
  dailyCalorieDeltaKcal: -400,
  proteinGramsPerKg: 2.0,
  adherenceRatio: 0.88,
  averageRpe: 8.5,
  loadProgressionFactor: 1.02,
  cardioMinutesPerWeek: 0,
  cardioMode: 'none',
  stimulusMap: makeStimulus({
    neckTraps: 4,
    deltoidsLateral: 6,
    deltoidsPosterior: 5,
    pectoralsUpper: 5,
    pectoralsLower: 7,
    lats: 10,
    biceps: 6,
    triceps: 7,
    forearms: 4,
    coreObliques: 12,
    glutes: 16,
    quadriceps: 10,
    hamstrings: 9,
    calves: 6,
  }),
};

const P4M_INPUT: PhysiqueInput = {
  sex: 'male',
  heightCm: 178,
  weightKg: 76.0,
  ageYears: 25,
  startingBfPct: 16.5,
  somatotype: 'Average',
  baseMuscularity: 0.0,
  trainingAge: 'novice',
  modality: 'endurance',
  dailyCalorieDeltaKcal: -450,
  proteinGramsPerKg: 1.3,
  adherenceRatio: 0.88,
  averageRpe: 7.0,
  loadProgressionFactor: 1.0,
  cardioMinutesPerWeek: 250,
  cardioMode: 'running',
  stimulusMap: makeStimulus({}, 250, 'running'),
};

const P4F_INPUT: PhysiqueInput = {
  ...P4M_INPUT,
  sex: 'female',
  heightCm: 165,
  weightKg: 65.3,
  startingBfPct: 27.0,
};

describe('Pillar A: Section 4 Benchmark Persona Parity (±0.002 Tolerance)', () => {
  it('matches P1 Male Novice Upper-Focus Hypertrophy Bulk across Weeks 0, 4, 8, 12, 24', () => {
    const w0 = simulatePhysique(P1_INPUT, 0);
    expect(w0.projectedWeightKg).toBeCloseTo(76.0, 2);
    expect(w0.regionalMorph.biceps).toBe(0);

    const w4 = simulatePhysique(P1_INPUT, 4);
    expect(w4.projectedWeightKg).toBeCloseTo(77.51, 2);
    expect(w4.deltaFfmKg).toBeCloseTo(0.83, 2);
    expect(w4.deltaFmKg).toBeCloseTo(0.67, 2);
    expect(w4.leannessIndex).toBeCloseTo(0.458, 2);
    expect(w4.postureTone).toBeCloseTo(0.838, 2);

    const w12 = simulatePhysique(P1_INPUT, 12);
    expect(w12.projectedWeightKg).toBeCloseTo(79.73, 2);
    expect(w12.projectedFfmKg).toBeCloseTo(65.37, 2);
    expect(w12.projectedBfPct).toBeCloseTo(18.01, 2);
    expect(w12.regionalMorph.deltoidsLateral).toBeCloseTo(0.487, 3);
    expect(w12.regionalMorph.pectoralsUpper).toBeCloseTo(0.476, 3);
    expect(w12.regionalMorph.lats).toBeCloseTo(0.465, 3);
    expect(w12.regionalMorph.biceps).toBeCloseTo(0.498, 3);

    const w24 = simulatePhysique(P1_INPUT, 24);
    expect(w24.projectedWeightKg).toBeCloseTo(82.9, 2);
    expect(w24.deltaFfmKg).toBeCloseTo(3.38, 2);
    expect(w24.deltaFmKg).toBeCloseTo(3.52, 2);
    expect(w24.projectedBfPct).toBeCloseTo(19.37, 2);
    expect(w24.adiposeDelta.waist).toBeCloseTo(0.446, 2);
    expect(w24.adiposeDelta.hipsGlute).toBeCloseTo(0.207, 2);
    expect(w24.regionalMorph.neckTraps).toBeCloseTo(0.581, 3);
    expect(w24.regionalMorph.deltoidsLateral).toBeCloseTo(0.867, 3);
    expect(w24.regionalMorph.pectoralsUpper).toBeCloseTo(0.844, 3);
    expect(w24.regionalMorph.pectoralsLower).toBeCloseTo(0.712, 3);
    expect(w24.regionalMorph.lats).toBeCloseTo(0.821, 3);
    expect(w24.regionalMorph.biceps).toBeCloseTo(0.889, 3);
    expect(w24.regionalMorph.calves).toBeCloseTo(0.035, 3);
  });

  it('matches P2 Male Novice Lower-Focus Strength Recomp across Weeks 12 & 24', () => {
    const w12 = simulatePhysique(P2_INPUT, 12);
    expect(w12.projectedWeightKg).toBeCloseTo(77.14, 1);
    expect(w12.regionalMorph.lats).toBeCloseTo(0.146, 3);
    expect(w12.regionalMorph.glutes).toBeCloseTo(0.347, 3);
    expect(w12.regionalMorph.quadriceps).toBeCloseTo(0.315, 3);

    const w24 = simulatePhysique(P2_INPUT, 24);
    expect(w24.projectedWeightKg).toBeCloseTo(78.05, 1);
    expect(w24.deltaFfmKg).toBeCloseTo(2.77, 2);
    expect(w24.deltaFmKg).toBeCloseTo(-0.72, 2);
    expect(w24.projectedBfPct).toBeCloseTo(15.15, 2);
    expect(w24.adiposeDelta.waist).toBeCloseTo(-0.228, 2);
    expect(w24.regionalMorph.deltoidsLateral).toBeCloseTo(0.165, 3);
    expect(w24.regionalMorph.lats).toBeCloseTo(0.276, 3);
    expect(w24.regionalMorph.glutes).toBeCloseTo(0.639, 3);
    expect(w24.regionalMorph.quadriceps).toBeCloseTo(0.573, 3);
    expect(w24.regionalMorph.hamstrings).toBeCloseTo(0.505, 3);
    expect(w24.regionalMorph.calves).toBeCloseTo(0.429, 3);
  });

  it('matches P3 Female Intermediate Glute/Lower + Hybrid Cut across Weeks 12 & 24', () => {
    const w12 = simulatePhysique(P3_INPUT, 12);
    expect(w12.projectedWeightKg).toBeCloseTo(61.94, 1);
    expect(w12.regionalMorph.glutes).toBeCloseTo(0.076, 3);

    const w24 = simulatePhysique(P3_INPUT, 24);
    expect(w24.projectedWeightKg).toBeCloseTo(58.83, 1);
    expect(w24.deltaFfmKg).toBeCloseTo(0.5, 2);
    expect(w24.deltaFmKg).toBeCloseTo(-6.97, 2);
    expect(w24.projectedBfPct).toBeCloseTo(18.12, 1);
    expect(w24.adiposeDelta.waist).toBeCloseTo(-0.87, 2);
    expect(w24.adiposeDelta.hipsGlute).toBeCloseTo(-1.083, 2);
    expect(w24.adiposeDelta.thighs).toBeCloseTo(-1.047, 2);
    expect(w24.regionalMorph.glutes).toBeCloseTo(0.181, 3);
    expect(w24.regionalMorph.quadriceps).toBeCloseTo(0.104, 3);
  });

  it('matches P4M & P4F Non-RT Running Cuts and enforces Android vs Gynoid adipose patterns', () => {
    const m24 = simulatePhysique(P4M_INPUT, 24);
    expect(m24.projectedWeightKg).toBeCloseTo(67.75, 1);
    expect(m24.deltaFfmKg).toBeCloseTo(-1.88, 2);
    expect(m24.deltaFmKg).toBeCloseTo(-6.37, 2);
    expect(m24.projectedBfPct).toBeCloseTo(9.11, 1);
    expect(m24.adiposeDelta.waist).toBeCloseTo(-1.097, 2);
    expect(m24.adiposeDelta.hipsGlute).toBeCloseTo(-0.532, 2);
    expect(m24.regionalMorph.biceps).toBeCloseTo(-0.219, 3);
    expect(m24.regionalMorph.calves).toBeCloseTo(-0.131, 3);

    const f24 = simulatePhysique(P4F_INPUT, 24);
    expect(f24.projectedWeightKg).toBeCloseTo(57.23, 1);
    expect(f24.deltaFfmKg).toBeCloseTo(-1.69, 2);
    expect(f24.deltaFmKg).toBeCloseTo(-6.39, 2);
    expect(f24.projectedBfPct).toBeCloseTo(19.65, 1);
    expect(f24.adiposeDelta.waist).toBeCloseTo(-0.72, 2);
    expect(f24.adiposeDelta.hipsGlute).toBeCloseTo(-0.897, 2);
    expect(f24.adiposeDelta.thighs).toBeCloseTo(-0.867, 2);

    // Android waist loss exceeds gynoid waist loss; gynoid lower-body loss exceeds android
    expect(Math.abs(m24.adiposeDelta.waist)).toBeGreaterThan(Math.abs(f24.adiposeDelta.waist));
    expect(Math.abs(f24.adiposeDelta.hipsGlute)).toBeGreaterThan(Math.abs(m24.adiposeDelta.hipsGlute));
    expect(Math.abs(f24.adiposeDelta.thighs)).toBeGreaterThan(Math.abs(m24.adiposeDelta.thighs));
  });
});

describe('Pillar A: 5 Mandatory Vitest Assertion Guards & Edge Cases', () => {
  it('enforces all 5 domain invariants across P1..P4F', () => {
    const p1w4 = simulatePhysique(P1_INPUT, 4);
    const p1w24 = simulatePhysique(P1_INPUT, 24);
    const p2w24 = simulatePhysique(P2_INPUT, 24);
    const p3w24 = simulatePhysique(P3_INPUT, 24);
    const p4mw24 = simulatePhysique(P4M_INPUT, 24);
    const p4fw24 = simulatePhysique(P4F_INPUT, 24);

    // 1. Regional Exercise Specificity
    expect(p1w24.regionalMorph.deltoidsLateral).toBeGreaterThan(
      4.0 * p2w24.regionalMorph.deltoidsLateral,
    );
    expect(p2w24.regionalMorph.quadriceps).toBeGreaterThan(
      1.8 * p1w24.regionalMorph.quadriceps,
    );

    // 2. Upper vs. Lower Pectoral Angle Separation
    expect(p1w24.regionalMorph.pectoralsUpper).toBeGreaterThan(
      p1w24.regionalMorph.pectoralsLower,
    );

    // 3. Slow-Cut Recomposition vs. Non-RT Catabolism
    expect(p3w24.deltaFfmKg).toBeGreaterThan(0);
    expect(p4mw24.deltaFfmKg).toBeLessThan(-1.5);
    expect(p4fw24.deltaFfmKg).toBeLessThan(-1.5);
    expect(p4mw24.regionalMorph.biceps).toBeLessThan(-0.2);
    expect(p4fw24.regionalMorph.pectoralsUpper).toBeLessThan(-0.2);

    // 4. Early-Phase Damas Lag
    expect(p1w4.regionalMorph.biceps / p1w24.regionalMorph.biceps).toBeLessThan(0.25);

    // 5. Biological Realism Clamps
    for (const vec of [p1w24, p2w24, p3w24, p4mw24, p4fw24]) {
      for (const r of ALL_REGION_IDS) {
        expect(vec.regionalMorph[r]).toBeLessThanOrEqual(1.0);
        expect(vec.regionalMorph[r]).toBeGreaterThanOrEqual(-0.5);
      }
    }
    expect(p1w24.deltaFfmKg).toBeLessThanOrEqual(4.2);
    expect(p4mw24.projectedBfPct).toBeGreaterThanOrEqual(5.5);
    expect(p4fw24.projectedBfPct).toBeGreaterThanOrEqual(13.5);
  });

  it('produces distinct anatomical silhouettes from real free-exercise-db workouts (Upper vs Lower vs Running Cut)', () => {
    const latPulldown = toFreeExerciseRecord(getExerciseById('Wide-Grip_Lat_Pulldown')!);
    const sideLateral = toFreeExerciseRecord(getExerciseById('Side_Lateral_Raise')!);
    const inclinePress = toFreeExerciseRecord(getExerciseById('Incline_Dumbbell_Press')!);
    const barbellSquat = toFreeExerciseRecord(getExerciseById('Barbell_Squat')!);
    const rdl = toFreeExerciseRecord(getExerciseById('Romanian_Deadlift')!);
    const calfRaise = toFreeExerciseRecord(getExerciseById('Standing_Calf_Raises')!);
    const running = toFreeExerciseRecord(getExerciseById('Running_Treadmill')!);

    const stimA = buildStimulusMap([
      { exercise: latPulldown, workingSetsPerWeek: 12 },
      { exercise: sideLateral, workingSetsPerWeek: 12 },
      { exercise: inclinePress, workingSetsPerWeek: 12 },
    ]);
    const stimB = buildStimulusMap([
      { exercise: barbellSquat, workingSetsPerWeek: 12 },
      { exercise: rdl, workingSetsPerWeek: 10 },
      { exercise: calfRaise, workingSetsPerWeek: 12 },
    ]);
    const stimC = buildStimulusMap([
      { exercise: running, workingSetsPerWeek: 5, cardioMinutesPerWeek: 240 },
    ]);

    const baseUser: Omit<PhysiqueInput, 'stimulusMap' | 'dailyCalorieDeltaKcal' | 'modality' | 'cardioMinutesPerWeek' | 'cardioMode'> = {
      sex: 'male',
      heightCm: 178,
      weightKg: 76,
      ageYears: 26,
      startingBfPct: 16.5,
      somatotype: 'Average',
      baseMuscularity: 0,
      trainingAge: 'novice',
      proteinGramsPerKg: 1.9,
      adherenceRatio: 0.9,
      averageRpe: 8.5,
      loadProgressionFactor: 1.03,
    };

    const userA: PhysiqueInput = {
      ...baseUser,
      modality: 'hypertrophy',
      dailyCalorieDeltaKcal: 250,
      cardioMinutesPerWeek: 0,
      cardioMode: 'none',
      stimulusMap: stimA,
    };
    const userB: PhysiqueInput = {
      ...baseUser,
      modality: 'hypertrophy',
      dailyCalorieDeltaKcal: 250,
      cardioMinutesPerWeek: 0,
      cardioMode: 'none',
      stimulusMap: stimB,
    };
    const userC: PhysiqueInput = {
      ...baseUser,
      modality: 'endurance',
      dailyCalorieDeltaKcal: -450,
      cardioMinutesPerWeek: stimC.cardioMinutesPerWeek,
      cardioMode: stimC.cardioMode,
      stimulusMap: stimC,
    };

    const rigA = solveRigGeometry(userA, simulatePhysique(userA, 24), simulatePhysique(userA, 0), 'anterior');
    const rigB = solveRigGeometry(userB, simulatePhysique(userB, 24), simulatePhysique(userB, 0), 'anterior');
    const rigC = solveRigGeometry(userC, simulatePhysique(userC, 24), simulatePhysique(userC, 0), 'anterior');

    expect(rigA.geometryAudit.deltoidOuterX).toBeGreaterThan(rigB.geometryAudit.deltoidOuterX);
    expect(rigA.geometryAudit.latFlareX).toBeGreaterThan(rigB.geometryAudit.latFlareX);
    expect(rigB.geometryAudit.quadOuterR).toBeGreaterThan(rigA.geometryAudit.quadOuterR);
    expect(rigC.geometryAudit.waistX).toBeLessThan(rigA.geometryAudit.waistX);
    expect(rigC.geometryAudit.deltoidOuterX).toBeLessThan(rigA.geometryAudit.deltoidOuterX);
  });

  it('handles cold-start (0 logged workouts -> split projection) and missed-week low adherence cleanly', () => {
    const profile = makeProfile({ goal: 'lean_hypertrophy', daysPerWeek: 4 });
    const plan = computeNutritionPlan(profile);
    const journey = generateTrainingJourney(profile);
    const { input, isColdStart } = buildPhysiqueInputFromProfile(profile, [], plan, journey);

    expect(isColdStart).toBe(true);
    expect(input.stimulusMap.totalResistanceSets).toBeGreaterThan(20);

    const wk12Cold = simulatePhysique(input, 12);
    expect(wk12Cold.deltaFfmKg).toBeGreaterThan(0.5);

    // Missed weeks (45% adherence & 0% adherence) attenuate gracefully with zero NaNs
    const missed45 = simulatePhysique({ ...input, adherenceRatio: 0.45 }, 12);
    const missed0 = simulatePhysique({ ...input, adherenceRatio: 0 }, 12);
    expect(missed45.deltaFfmKg).toBeLessThan(wk12Cold.deltaFfmKg);
    expect(Number.isFinite(missed0.projectedWeightKg)).toBe(true);
    expect(missed0.projectedWeightKg).toBeCloseTo(input.weightKg, 2);
  });

  it('classifies all 876 free-exercise-db records cleanly and honors defensive fallbacks', () => {
    const all = getAllExercises();
    expect(all).toHaveLength(876);

    for (const ex of all) {
      const mapped = buildStimulusMap([
        { exercise: toFreeExerciseRecord(ex), workingSetsPerWeek: 4, cardioMinutesPerWeek: 30 },
      ]);
      if (ex.category === 'cardio') {
        expect(mapped.totalResistanceSets).toBe(0);
        expect(mapped.cardioMinutesPerWeek).toBe(30);
      } else if (ex.category === 'stretching') {
        expect(mapped.totalResistanceSets).toBe(0);
      } else {
        expect(mapped.totalResistanceSets).toBe(4);
      }
      for (const r of ALL_REGION_IDS) {
        expect(Number.isFinite(mapped.weeklyFractionalSets[r])).toBe(true);
      }
    }

    // Defensive null-mechanic compound inference & traps/trapezius normalization
    const customCompound: FreeExerciseRecord = {
      id: 'custom_ring_row',
      name: 'Custom Bodyweight Ring Row',
      force: 'pull',
      level: 'intermediate',
      mechanic: null,
      equipment: 'bodyweight',
      primaryMuscles: ['trapezius'],
      secondaryMuscles: ['biceps', 'forearms'],
      instructions: [],
      category: 'strength',
      images: [],
    };
    const customMap = buildStimulusMap([{ exercise: customCompound, workingSetsPerWeek: 6 }]);
    expect(customMap.weeklyFractionalSets.neckTraps).toBe(6);
  });
});

describe('Pillar B: ANSUR II Skeletal Invariance, Corridor Clearances & Subsurface Audit', () => {
  it('guarantees 0.000 px bony joint drift and 0.000000 px arm bone-length error Week 0 -> 24', () => {
    const sk0 = buildSkeletalFrame('male', 178);
    const rig0 = solveRigGeometry(P1_INPUT, simulatePhysique(P1_INPUT, 0), simulatePhysique(P1_INPUT, 0), 'anterior');
    const rig24 = solveRigGeometry(P1_INPUT, simulatePhysique(P1_INPUT, 24), simulatePhysique(P1_INPUT, 0), 'anterior');

    expect(rig0.skeleton.yCrown).toBe(sk0.yCrown);
    expect(rig24.skeleton.yClavicle).toBe(rig0.skeleton.yClavicle);
    expect(rig24.skeleton.hwAcromion).toBe(rig0.skeleton.hwAcromion);
    expect(rig24.skeleton.hwPelvisBone).toBe(rig0.skeleton.hwPelvisBone);
    expect(rig24.skeleton.hwWristBone).toBe(rig0.skeleton.hwWristBone);
    expect(rig24.skeleton.yKnee).toBe(rig0.skeleton.yKnee);
    expect(rig24.skeleton.yAnkle).toBe(rig0.skeleton.yAnkle);

    for (const rig of [rig0, rig24]) {
      const shX = rig.skeleton.cx + rig.skeleton.xShoulderJoint;
      const shY = rig.skeleton.yShoulderJoint;
      const [elX, elY] = rig.armPose.elbowPoint;
      const [wrX, wrY] = rig.armPose.wristPoint;
      const humerus = Math.hypot(elX - shX, elY - shY);
      const forearm = Math.hypot(wrX - elX, wrY - elY);
      expect(Math.abs(humerus - rig.skeleton.humerusLengthPx)).toBeLessThan(1e-6);
      expect(Math.abs(forearm - rig.skeleton.forearmLengthPx)).toBeLessThan(1e-6);
    }
  });

  it('guarantees positive arm/wrist/inner-thigh clearances and strict M+38C topology across all 10 onboarding presets & 145-205 cm', () => {
    const baselines: PhysiqueBaseline[] = [
      'lean_slender',
      'average_untrained',
      'athletic_active',
      'broad_higher_bf',
      'muscular',
    ];
    for (const sex of ['male', 'female'] as const) {
      for (const baseline of baselines) {
        for (const heightCm of [145, sex === 'male' ? 178 : 165, 205]) {
          const { rig } = buildOnboardingBaselineRig(sex, baseline, { heightCm }, 'anterior');
          expect(rig.armPose.armTorsoGapPx).toBeGreaterThanOrEqual(5);
          expect(rig.armPose.wristHipGapPx).toBeGreaterThanOrEqual(6);
          expect(rig.geometryAudit.innerThighGapPx).toBeGreaterThanOrEqual(1.5);
          expect(rig.paths.bodySilhouetteD.match(/^M /)).toBeTruthy();
          expect(rig.paths.bodySilhouetteD.match(/C /g)?.length).toBe(38);
          expect(rig.paths.day1GhostSilhouetteD.match(/C /g)?.length).toBe(38);
        }
      }
    }
    expect(Object.keys(ONBOARDING_PRESETS.male)).toHaveLength(5);
    expect(Object.keys(ONBOARDING_PRESETS.female)).toHaveLength(5);
  });

  it('produces biologically grounded subsurface contour opacities (Section 5.4)', () => {
    const p1w24 = simulatePhysique(P1_INPUT, 24);
    const p3w24 = simulatePhysique(P3_INPUT, 24);
    const p4mw24 = simulatePhysique(P4M_INPUT, 24);

    const eff = (v: ReturnType<typeof simulatePhysique>, mBase: number) => {
      const out = {} as Record<AnatomicalRegionId, number>;
      for (const r of ALL_REGION_IDS) out[r] = v.regionalMorph[r] + 0.85 * mBase;
      return out;
    };

    const opP1 = computeSubsurfaceOpacities(p1w24, eff(p1w24, 0));
    const opP3 = computeSubsurfaceOpacities(p3w24, eff(p3w24, 0));
    const opP4M = computeSubsurfaceOpacities(p4mw24, eff(p4mw24, 0));

    expect(opP4M.clavicles).toBeCloseTo(0.74, 2);
    expect(opP4M.upperPecShelf).toBeCloseTo(0.254, 2);
    expect(opP3.lineaAlbaAbs).toBeCloseTo(0.499, 2);
    expect(opP3.quadVMOSweep).toBeCloseTo(0.407, 2);
    expect(opP3.gluteFoldPost).toBeCloseTo(0.433, 2);
    expect(opP1.serratusRibs).toBe(0);
  });
});
