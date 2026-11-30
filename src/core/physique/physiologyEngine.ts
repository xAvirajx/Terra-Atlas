import { computeNutritionPlan, type NutritionPlan } from '../nutrition/nutritionEngine';
import { buildExerciseHistoryMap } from '../training/prTracker';
import { generateTrainingJourney, type TrainingJourneyPlan } from '../training/trainingEngine';
import type {
  DailyLogEntry,
  PhysiqueBaseline,
  PhysiqueGoal,
  TrainingModality as DomainModality,
  UserProfile,
} from '../types/domain';
import {
  ALL_REGION_IDS,
  FEMALE_ADIPOSE_DELTA_WEIGHTS,
  MODALITY_CFG,
  ONBOARDING_PRESETS,
  REGION_PARAMS,
  TRAINING_AGE_CFG,
} from './constants';
import {
  buildStimulusMap,
  projectSplitToWeeklyExercises,
  summarizeDailyLogsForPhysique,
} from './exerciseMapper';
import type {
  AdiposeDepotId,
  AnatomicalRegionId,
  BiologicalSex,
  CardioMode,
  PhysiqueInput,
  RegionalBreakdownItem,
  RegionalMorphVector,
  SomatotypePreset,
  TrainingAge,
  TrainingModality,
} from './types';

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function volumeDoseResponse(
  vr: number,
  mv: number,
  mav: number,
  mrv: number,
): number {
  if (vr <= 0.01) return 0;
  if (vr < mv) {
    return clamp(0.9 * Math.sqrt(vr / mav), 0, 1) * (0.4 + 0.6 * (vr / mv));
  }
  if (vr <= mrv) {
    return clamp(0.9 * Math.sqrt(vr / mav), 0, 1);
  }
  return clamp(1.0 - 0.25 * Math.min((vr - mrv) / mrv, 1), 0.75, 1);
}

export function rpeEffortFactor(avgRpe: number): number {
  const rir = clamp(10 - avgRpe, 0, 8);
  if (rir <= 1) return 1.0;
  if (rir <= 3) return 1.0 - 0.055 * (rir - 1);
  return Math.max(0.25, 0.89 * Math.exp(-0.28 * (rir - 3)));
}

export function ageFactor(ageYears: number): number {
  const a = clamp(ageYears, 16, 85);
  if (a <= 32) return 1.0;
  return clamp(1.0 - 0.0065 * (a - 32), 0.65, 1.0);
}

export function proteinFactor(
  proteinGramsPerKg: number,
  dailyCalorieDeltaEff: number,
  startingBfPct: number,
): number {
  const pTarget =
    dailyCalorieDeltaEff < -100
      ? Math.max(1.62, 2.35 * (1 - startingBfPct / 100))
      : 1.62;
  if (proteinGramsPerKg >= pTarget) return 1.0;
  return clamp(0.45 + 0.55 * Math.pow(Math.max(0, proteinGramsPerKg) / pTarget, 0.85), 0.45, 1.0);
}

export function enduranceInterferenceFactor(
  cardioMode: CardioMode,
  cardioMinutesPerWeek: number,
): number {
  if (cardioMode === 'running' && cardioMinutesPerWeek > 90) {
    return clamp(1.0 - 0.00055 * (cardioMinutesPerWeek - 90), 0.84, 1.0);
  }
  if (cardioMode === 'cycling' && cardioMinutesPerWeek > 150) {
    return clamp(1.0 - 0.0002 * (cardioMinutesPerWeek - 150), 0.94, 1.0);
  }
  return 1.0;
}

export function phaseKinetics(week: number): {
  kNeural: number;
  kGlyc: number;
  kMyo: number;
} {
  const w = clamp(week, 0, 24);
  if (w === 0) return { kNeural: 0, kGlyc: 0, kMyo: 0 };
  const kNeural = 1 - Math.exp(-w / 2.2);
  const kGlyc = 1 - Math.exp(-w / 1.2);
  const myoRaw = Math.max(0, w - 2.3 * (1 - Math.exp(-w / 2.3)));
  const myoNorm = 24 - 2.3 * (1 - Math.exp(-24 / 2.3));
  const kMyo = Math.pow(myoRaw, 0.88) / Math.pow(myoNorm, 0.88);
  return { kNeural, kGlyc, kMyo };
}

export function energyAnabolicModifier(
  sex: BiologicalSex,
  weightKg0: number,
  bfPct0: number,
  dailyCalorieDeltaEff: number,
  recompBonus: number,
  fProt: number,
): number {
  const bfFloor = sex === 'male' ? 10 : 18;
  const bfRes = clamp((bfPct0 - bfFloor) / 10, 0.25, 1.3);
  const recompCap = recompBonus * bfRes * (0.6 + 0.4 * fProt);
  const bMaint = 0.74 + 0.12 * recompBonus;

  if (dailyCalorieDeltaEff >= 0) {
    return clamp(
      bMaint + (1.08 - bMaint) * (1 - Math.exp(-dailyCalorieDeltaEff / 220)),
      0.7,
      1.08,
    );
  }

  const rLoss = ((7 * -dailyCalorieDeltaEff) / 7700 / Math.max(30, weightKg0)) * 100;
  const r0 = 0.6 + 0.48 * clamp(recompCap, 0.15, 1.15);

  if (rLoss <= r0) {
    return clamp(0.1 + (bMaint - 0.1) * Math.pow(1 - rLoss / r0, 0.75), 0.05, bMaint);
  }
  return clamp(-0.22 * Math.min((rLoss - r0) / 0.5, 1.5), -0.32, 0);
}

/**
 * Deterministic 5-stage sports-science simulation computing whole-body composition,
 * 14 regional hypertrophy CSA deltas, normalized morph drivers [-0.50, +1.00],
 * and sex-specific adipose depot shifts across Week 0 -> 24.
 */
export function simulatePhysique(
  input: PhysiqueInput,
  week: number,
): RegionalMorphVector {
  const w = clamp(week, 0, 24);
  const taCfg = TRAINING_AGE_CFG[input.trainingAge];
  const modCfg = MODALITY_CFG[input.modality];
  const adherence = clamp(input.adherenceRatio, 0, 1);
  const loadProg = clamp(input.loadProgressionFactor, 0.75, 1.08);
  const bf0 = clamp(input.startingBfPct, input.sex === 'male' ? 5.5 : 13.5, 55);
  const w0 = Math.max(30, input.weightKg);

  const fm0 = w0 * (bf0 / 100);
  const ffm0 = w0 - fm0;
  const smm0 = (input.sex === 'male' ? 0.45 : 0.4) * ffm0;
  const bfCeil = input.sex === 'male' ? 23.0 : 31.0;

  if (w === 0) {
    const zeroRegions = {} as Record<AnatomicalRegionId, number>;
    for (const id of ALL_REGION_IDS) zeroRegions[id] = 0;
    return {
      week: 0,
      projectedWeightKg: w0,
      projectedFfmKg: ffm0,
      projectedFmKg: fm0,
      projectedBfPct: bf0,
      deltaFfmKg: 0,
      deltaFmKg: 0,
      leannessIndex: clamp((bfCeil - bf0) / 13, 0, 1),
      postureTone: 0,
      regionalMorph: { ...zeroRegions },
      regionalCsaPct: { ...zeroRegions },
      adiposeDelta: { waist: 0, chestBack: 0, hipsGlute: 0, thighs: 0, arms: 0 },
    };
  }

  const dEeff = input.dailyCalorieDeltaKcal * adherence;
  const eCum = 7 * w * dEeff * (1 - 0.12 * (1 - Math.exp(-w / 8)));
  const fRpe = rpeEffortFactor(input.averageRpe);
  const fAge = ageFactor(input.ageYears);
  const fProt = proteinFactor(input.proteinGramsPerKg, dEeff, bf0);
  const fEnergy = energyAnabolicModifier(
    input.sex,
    w0,
    bf0,
    dEeff,
    taCfg.recompBonus,
    fProt,
  );
  const { kNeural, kGlyc, kMyo } = phaseKinetics(w);
  const fInterfer = enduranceInterferenceFactor(input.cardioMode, input.cardioMinutesPerWeek);

  const totalRtSets = input.stimulusMap.totalResistanceSets;
  const adherentRtSets = totalRtSets * adherence;
  const isNonRtCut = dEeff < -150 && totalRtSets < 8;
  const isInactiveMaintenance = adherentRtSets <= 0.01 && Math.abs(dEeff) <= 10;

  const glycBase = isInactiveMaintenance
    ? 0
    : isNonRtCut
      ? -0.032
      : dEeff > 50
        ? 0.026
        : dEeff >= -100
          ? 0.014
          : -0.006;

  const regionalMorph = {} as Record<AnatomicalRegionId, number>;
  const regionalCsaPct = {} as Record<AnatomicalRegionId, number>;
  let sumMassCsa = 0;

  for (const r of ALL_REGION_IDS) {
    const cfg = REGION_PARAMS[r];
    const rawSets = input.stimulusMap.weeklyFractionalSets[r] ?? 0;
    const vr = rawSets * adherence;

    const mv = Math.max(1, cfg.mv * taCfg.landmarkShift);
    const mav = Math.max(8, cfg.mav * taCfg.landmarkShift);
    const mrv = Math.max(14, cfg.mrv * taCfg.landmarkShift);
    const sVol = volumeDoseResponse(vr, mv, mav, mrv);

    const fSex = input.sex === 'male' ? 1.0 : cfg.femaleAbsScale;
    const fZone =
      cfg.zone === 'lower' ? modCfg.lowerCap * fInterfer : 1.0;
    const qualityBias = clamp(input.stimulusMap.regionalQualityBias?.[r] ?? 1.0, 0.6, 1.2);

    let dCsaMyo = 0;
    if (isNonRtCut) {
      const baseAtrophy =
        cfg.zone === 'upper' || cfg.zone === 'core'
          ? -0.08
          : r === 'calves'
            ? -0.02
            : -0.042;
      dCsaMyo =
        baseAtrophy *
        clamp(-dEeff / 500, 0, 1.5) *
        (1.35 - (0.65 + 0.35 * fProt)) *
        (w / 24);
    } else if (vr > 0.5 && fEnergy > 0) {
      dCsaMyo =
        cfg.maxCsa *
        taCfg.rate *
        fSex *
        fAge *
        fProt *
        fRpe *
        modCfg.hyperEff *
        fZone *
        qualityBias *
        loadProg *
        sVol *
        fEnergy *
        kMyo;
    } else if (dEeff < -200 && vr <= 0.5) {
      dCsaMyo =
        -0.045 *
        clamp(-dEeff / 500, 0, 1.5) *
        (1.35 - (0.65 + 0.35 * fProt)) *
        (w / 24);
    }

    dCsaMyo = clamp(dCsaMyo, -0.095, 1.05 * cfg.maxCsa * taCfg.rate * fSex);

    const glycWeight = isNonRtCut ? 0.7 : vr >= 4 ? 1.0 : 0.3;
    const dCsaGlyc = glycBase * kGlyc * glycWeight;
    const totalCsa = dCsaMyo + dCsaGlyc;

    regionalMorph[r] = clamp(totalCsa / 0.22, -0.5, 1.0);
    regionalCsaPct[r] = totalCsa * 100;
    sumMassCsa += cfg.massWeight * dCsaMyo;
  }

  const maxFfm24 = taCfg.ffmCap24Kg[input.sex];
  const rawFfmMyo = 1.15 * smm0 * sumMassCsa;
  const fullGlycMass = input.sex === 'male' ? 0.48 : 0.34;
  const dFfmGlyc = fullGlycMass * (glycBase / 0.026) * kGlyc;

  let dFfmMyo = clamp(rawFfmMyo, -3.5, maxFfm24 * (w / 24));
  let deltaFfmKg: number;
  let deltaFmKg: number;

  if (isNonRtCut) {
    const isRunning = input.cardioMode === 'running' ? 1 : 0;
    const ffmLossFrac = clamp(0.24 - 0.05 * fProt - 0.03 * isRunning, 0.14, 0.28);
    deltaFmKg = -(Math.abs(eCum) / 7700) * (1 - ffmLossFrac);
    dFfmMyo = -(Math.abs(eCum) / 7700) * ffmLossFrac;
    deltaFfmKg = dFfmMyo + dFfmGlyc;
  } else {
    deltaFfmKg = dFfmMyo + dFfmGlyc;
    deltaFmKg = (eCum - 2200 * dFfmMyo) / 7700;
  }

  const rawFfm = Math.max(25, ffm0 + deltaFfmKg);
  const essentialFloor = input.sex === 'male' ? 0.055 : 0.135;
  const minFm = (essentialFloor * rawFfm) / (1 - essentialFloor);
  const projectedFmKg = Math.max(minFm, fm0 + deltaFmKg);
  const clampedDeltaFmKg = projectedFmKg - fm0;
  const projectedFfmKg = rawFfm;
  const projectedWeightKg = projectedFfmKg + projectedFmKg;
  const projectedBfPct = Math.max(essentialFloor * 100, (projectedFmKg / projectedWeightKg) * 100);

  const dBfPp = projectedBfPct - bf0;
  const adiposeDelta = computeAdiposeDelta(input.sex, dBfPp);

  return {
    week: w,
    projectedWeightKg,
    projectedFfmKg,
    projectedFmKg,
    projectedBfPct,
    deltaFfmKg,
    deltaFmKg: clampedDeltaFmKg,
    leannessIndex: clamp((bfCeil - projectedBfPct) / 13, 0, 1),
    postureTone: modCfg.postureTone * kNeural,
    regionalMorph,
    regionalCsaPct,
    adiposeDelta,
  };
}

function computeAdiposeDelta(
  sex: BiologicalSex,
  dBfPp: number,
): Record<AdiposeDepotId, number> {
  if (sex === 'female') {
    return {
      waist: (dBfPp / 10) * FEMALE_ADIPOSE_DELTA_WEIGHTS.waist,
      chestBack: (dBfPp / 10) * FEMALE_ADIPOSE_DELTA_WEIGHTS.chestBack,
      hipsGlute: (dBfPp / 10) * FEMALE_ADIPOSE_DELTA_WEIGHTS.hipsGlute,
      thighs: (dBfPp / 10) * FEMALE_ADIPOSE_DELTA_WEIGHTS.thighs,
      arms: (dBfPp / 10) * FEMALE_ADIPOSE_DELTA_WEIGHTS.arms,
    };
  }

  const waistPriority =
    dBfPp >= 0 ? 1.15 : Math.abs(dBfPp) < 4.5 ? 1.25 : 1.1;

  return {
    waist: (dBfPp / 10) * 1.35 * waistPriority,
    chestBack: (dBfPp / 10) * 0.9,
    hipsGlute: (dBfPp / 10) * 0.72,
    thighs: (dBfPp / 10) * 0.68,
    arms: (dBfPp / 10) * 0.6,
  };
}

export function mapBaselineToSomatotype(baseline: PhysiqueBaseline): SomatotypePreset {
  switch (baseline) {
    case 'lean_slender':
      return 'Lean';
    case 'average_untrained':
      return 'Average';
    case 'athletic_active':
      return 'Athletic';
    case 'broad_higher_bf':
      return 'Broad / Higher BF';
    case 'muscular':
      return 'Muscular';
  }
}

export function inferTrainingAgeFromBaseline(baseline: PhysiqueBaseline): TrainingAge {
  if (baseline === 'muscular') return 'advanced';
  if (baseline === 'athletic_active') return 'intermediate';
  return 'novice';
}

export function mapDomainModalityToEngine(
  modality: DomainModality,
  goal: PhysiqueGoal,
): TrainingModality {
  if (goal === 'strength_power') return 'strength';
  if (modality === 'calisthenics') return 'calisthenics';
  if (modality === 'cardio' || goal === 'endurance') return 'endurance';
  if (modality === 'hybrid') return 'hybrid';
  return 'hypertrophy';
}

/**
 * Derives realistic starting BF% and baseMuscularity from sex, height, weight, and somatotype
 * using Gallagher et al. (2000) and ACE bands with Section 5.3 BMI deviation nudging.
 */
export function deriveStartingComposition(
  sex: BiologicalSex,
  somatotype: SomatotypePreset,
  heightCm: number,
  weightKg: number,
  explicitBfPct?: number,
): { startingBfPct: number; baseMuscularity: number } {
  const preset = ONBOARDING_PRESETS[sex][somatotype];
  const hm = clamp(heightCm, 140, 215) / 100;
  const bmi = clamp(weightKg, 30, 250) / (hm * hm);
  const bmiDelta = bmi - preset.referenceBmi;

  const bfMin = sex === 'male' ? 8 : 16;
  const bfMax = sex === 'male' ? 38 : 45;

  const startingBfPct =
    typeof explicitBfPct === 'number' && Number.isFinite(explicitBfPct) && explicitBfPct >= 4
      ? clamp(explicitBfPct, 5, 55)
      : clamp(preset.startingBfPct + bmiDelta * 1.1, bfMin, bfMax);

  const muscularNudge =
    somatotype === 'Athletic' || somatotype === 'Muscular'
      ? clamp(bmiDelta * 0.04, -0.1, 0.12)
      : 0;

  return {
    startingBfPct,
    baseMuscularity: clamp(preset.baseMuscularity + muscularNudge, -0.2, 0.75),
  };
}

function estimateProgressionFactor(logs: DailyLogEntry[]): number {
  if (logs.length < 3) return 1.0;
  const history = buildExerciseHistoryMap(logs);
  const entries = Object.values(history);
  if (entries.length === 0) return 1.0;

  // Compare best recorded load/volume vs earliest session when available
  const sortedAsc = [...logs].sort((a, b) => a.dateIso.localeCompare(b.dateIso));
  const firstHalf = sortedAsc.slice(0, Math.ceil(sortedAsc.length / 2));
  const secondHalf = sortedAsc.slice(Math.ceil(sortedAsc.length / 2));
  if (secondHalf.length === 0) return 1.0;

  const avgLoad = (subset: DailyLogEntry[]) => {
    let total = 0;
    let count = 0;
    for (const d of subset) {
      for (const ex of d.exercises) {
        for (const s of ex.sets) {
          total += s.weightKg > 0 ? s.weightKg : s.reps;
          count += 1;
        }
      }
    }
    return count > 0 ? total / count : 0;
  };

  const early = avgLoad(firstHalf);
  const late = avgLoad(secondHalf);
  if (early <= 0 || late <= 0) return 1.0;
  const ratio = late / early;
  return clamp(0.95 + (ratio - 1) * 0.5, 0.85, 1.08);
}

/**
 * Connects Terra Atlas UserProfile, DailyLogEntry[], NutritionPlan, and TrainingJourneyPlan
 * directly into the pure Pillar A PhysiqueInput contract (with automatic cold-start projection).
 */
export function buildPhysiqueInputFromProfile(
  profile: UserProfile,
  logs: DailyLogEntry[],
  nutritionPlan?: NutritionPlan,
  trainingJourney?: TrainingJourneyPlan,
  trainingAgeOverride?: TrainingAge,
): { input: PhysiqueInput; isColdStart: boolean } {
  const somatotype = mapBaselineToSomatotype(profile.baselinePhysique);
  const { startingBfPct, baseMuscularity } = deriveStartingComposition(
    profile.sex,
    somatotype,
    profile.heightCm,
    profile.weightKg,
    profile.bodyFatPercent,
  );
  const trainingAge =
    trainingAgeOverride ?? profile.trainingAge ?? inferTrainingAgeFromBaseline(profile.baselinePhysique);
  const modality = mapDomainModalityToEngine(profile.modality, profile.goal);

  const plan = nutritionPlan ?? computeNutritionPlan(profile);
  const journey = trainingJourney ?? generateTrainingJourney(profile);
  const logSummary = summarizeDailyLogsForPhysique(logs);
  const isColdStart = !logSummary.hasWorkoutData;

  let weeklyExercises = logSummary.weeklyExercises;
  let cardioMinutesPerWeek = logSummary.cardioMinutesPerWeek;
  let cardioMode = logSummary.cardioMode;

  if (isColdStart) {
    const projected = projectSplitToWeeklyExercises(journey, profile.modality);
    weeklyExercises = projected.exercises;
    cardioMinutesPerWeek = projected.cardioMinutesPerWeek;
    cardioMode = projected.cardioMode;
  }

  const stimulusMap = buildStimulusMap(weeklyExercises);
  if (cardioMinutesPerWeek > stimulusMap.cardioMinutesPerWeek) {
    stimulusMap.cardioMinutesPerWeek = cardioMinutesPerWeek;
    stimulusMap.cardioMode = cardioMode;
  }

  const input: PhysiqueInput = {
    sex: profile.sex,
    heightCm: clamp(profile.heightCm, 140, 215),
    weightKg: clamp(profile.weightKg, 30, 250),
    ageYears: clamp(profile.age, 16, 85),
    startingBfPct,
    somatotype,
    baseMuscularity,
    trainingAge,
    modality,
    dailyCalorieDeltaKcal: plan.calorieDelta,
    proteinGramsPerKg: plan.macros.proteinPerKgBw,
    adherenceRatio: logSummary.adherenceRatio,
    averageRpe: logSummary.averageRpe,
    loadProgressionFactor: isColdStart ? 1.0 : estimateProgressionFactor(logs),
    cardioMinutesPerWeek: stimulusMap.cardioMinutesPerWeek,
    cardioMode: stimulusMap.cardioMode,
    stimulusMap,
  };

  return { input, isColdStart };
}

/**
 * Produces human-readable, exercise-attributed breakdown items for the Studio Panel.
 */
export function computeRegionalBreakdown(
  input: PhysiqueInput,
  morphVector: RegionalMorphVector,
): RegionalBreakdownItem[] {
  const items: RegionalBreakdownItem[] = ALL_REGION_IDS.map((id) => ({
    regionId: id,
    label: REGION_PARAMS[id].label,
    csaPct: morphVector.regionalCsaPct[id] ?? 0,
    morphScore: morphVector.regionalMorph[id] ?? 0,
    weeklyFractionalSets: input.stimulusMap.weeklyFractionalSets[id] ?? 0,
    drivers: input.stimulusMap.regionExerciseDrivers?.[id] ?? [],
  }));

  return items.sort(
    (a, b) => Math.abs(b.csaPct) + b.weeklyFractionalSets * 0.25 - (Math.abs(a.csaPct) + a.weeklyFractionalSets * 0.25),
  );
}

/**
 * Estimates waist circumference delta in cm from adiposeDelta.waist & coreObliques change.
 */
export function estimateWaistContourDeltaCm(morphVector: RegionalMorphVector): number {
  const waistAdip = morphVector.adiposeDelta.waist ?? 0;
  const coreCsa = morphVector.regionalCsaPct.coreObliques ?? 0;
  const rawCm = waistAdip * 5.6 + Math.max(0, coreCsa) * 0.04;
  return Math.round(rawCm * 10) / 10;
}
