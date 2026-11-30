import type { NutritionPlan } from '../nutrition/nutritionEngine';
import type { TrainingJourneyPlan } from '../training/trainingEngine';
import type {
  DailyLogEntry,
  PhysiqueBaseline,
  PhysiqueGoal,
  SexModel,
  TrainingModality as DomainModality,
  UserProfile,
} from '../types/domain';
import { ALL_REGION_IDS, ONBOARDING_PRESETS } from './constants';
import { buildStimulusMap } from './exerciseMapper';
import {
  buildPhysiqueInputFromProfile,
  clamp,
  computeRegionalBreakdown,
  deriveStartingComposition,
  estimateWaistContourDeltaCm,
  inferTrainingAgeFromBaseline,
  mapBaselineToSomatotype,
  mapDomainModalityToEngine,
  simulatePhysique,
} from './physiologyEngine';
import { solveRigGeometry } from './skeletalRig';
import type {
  AnatomicalRegionId,
  AnatomicalRigParams,
  BodyView,
  PhysiqueInput,
  RegionalBreakdownItem,
  RegionalMorphVector,
  TrainingAge,
} from './types';

export interface BiometricRigInput {
  heightCm?: number;
  weightKg?: number;
  bodyFatPercent?: number;
}

export interface UserPhysiqueProjection {
  input: PhysiqueInput;
  isColdStart: boolean;
  baselineMorph: RegionalMorphVector;
  activeMorph: RegionalMorphVector;
  rig: AnatomicalRigParams;
  breakdown: RegionalBreakdownItem[];
  waistDeltaCm: number;
  shoulderToWaistRatio: number;
}

function emptyInputForPreset(
  sex: SexModel,
  baseline: PhysiqueBaseline,
  biometrics?: BiometricRigInput,
  goal: PhysiqueGoal = 'recomposition',
  modality: DomainModality = 'commercial_gym',
): PhysiqueInput {
  const somatotype = mapBaselineToSomatotype(baseline);
  const preset = ONBOARDING_PRESETS[sex][somatotype];
  const heightCm = clamp(biometrics?.heightCm ?? (sex === 'male' ? 178 : 165), 140, 215);
  const defaultWeightKg =
    Math.round(preset.referenceBmi * (heightCm / 100) * (heightCm / 100) * 10) / 10;
  const weightKg = clamp(biometrics?.weightKg ?? defaultWeightKg, 30, 250);
  const { startingBfPct, baseMuscularity } = deriveStartingComposition(
    sex,
    somatotype,
    heightCm,
    weightKg,
    biometrics?.bodyFatPercent,
  );

  const emptySets = {} as Record<AnatomicalRegionId, number>;
  for (const id of ALL_REGION_IDS) emptySets[id] = 0;

  return {
    sex,
    heightCm,
    weightKg,
    ageYears: 28,
    startingBfPct,
    somatotype,
    baseMuscularity,
    trainingAge: inferTrainingAgeFromBaseline(baseline),
    modality: mapDomainModalityToEngine(modality, goal),
    dailyCalorieDeltaKcal:
      goal === 'fat_loss'
        ? -400
        : goal === 'lean_hypertrophy' || goal === 'strength_power'
          ? 275
          : goal === 'recomposition'
            ? -120
            : 0,
    proteinGramsPerKg: 1.9,
    adherenceRatio: 0.85,
    averageRpe: 8.0,
    loadProgressionFactor: 1.0,
    cardioMinutesPerWeek: modality === 'cardio' ? 160 : 0,
    cardioMode: modality === 'cardio' ? 'running' : 'none',
    stimulusMap: {
      weeklyFractionalSets: emptySets,
      totalResistanceSets: 0,
      cardioMinutesPerWeek: modality === 'cardio' ? 160 : 0,
      cardioMode: modality === 'cardio' ? 'running' : 'none',
    },
  };
}

/**
 * Generates an anatomical Week-0 vector rig for the 5 onboarding baseline cards
 * or live Step 1 biometric previews.
 */
export function buildOnboardingBaselineRig(
  sex: SexModel,
  baseline: PhysiqueBaseline,
  biometrics?: BiometricRigInput,
  view: BodyView = 'anterior',
): { input: PhysiqueInput; morph: RegionalMorphVector; rig: AnatomicalRigParams } {
  const input = emptyInputForPreset(sex, baseline, biometrics);
  const morph = simulatePhysique(input, 0);
  const rig = solveRigGeometry(input, morph, morph, view, true);
  return { input, morph, rig };
}

/**
 * Projects a live Week-w anatomical rig from a UserProfile + logs + nutrition + split,
 * automatically falling back to planned split projection on cold start (0 logged workouts).
 */
export function projectUserPhysique(
  profile: UserProfile,
  logs: DailyLogEntry[],
  week: number,
  view: BodyView = 'anterior',
  nutritionPlan?: NutritionPlan,
  trainingJourney?: TrainingJourneyPlan,
  trainingAgeOverride?: TrainingAge,
): UserPhysiqueProjection {
  const { input, isColdStart } = buildPhysiqueInputFromProfile(
    profile,
    logs,
    nutritionPlan,
    trainingJourney,
    trainingAgeOverride,
  );
  const baselineMorph = simulatePhysique(input, 0);
  const activeMorph = simulatePhysique(input, week);
  const rig = solveRigGeometry(input, activeMorph, baselineMorph, view, true);
  const breakdown = computeRegionalBreakdown(input, activeMorph);
  const waistDeltaCm = estimateWaistContourDeltaCm(activeMorph);
  const shoulderToWaistRatio =
    Math.round((rig.geometryAudit.deltoidOuterX / Math.max(20, rig.geometryAudit.waistX)) * 100) /
    100;

  return {
    input,
    isColdStart,
    baselineMorph,
    activeMorph,
    rig,
    breakdown,
    waistDeltaCm,
    shoulderToWaistRatio,
  };
}

export { buildStimulusMap, simulatePhysique, solveRigGeometry };
