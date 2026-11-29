import type { PhysiqueGoal, SexModel, UserProfile } from '../types/domain';

export type BmrFormulaUsed = 'mifflin_st_jeor' | 'katch_mcardle';

export interface MacroTargets {
  proteinGrams: number;
  proteinPerKgBw: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  hydrationLiters: number;
  mealsPerDay: number;
}

export interface NutritionPlan {
  formulaUsed: BmrFormulaUsed;
  mifflinBmr: number;
  katchBmr: number | null;
  selectedBmr: number;
  estimatedTdee: number;
  tdeeBandLow: number;
  tdeeBandHigh: number;
  dailyCalories: number;
  calorieDelta: number;
  weeklyRateNote: string;
  macros: MacroTargets;
  calibrationNote: string;
  dietBreakSuggested: boolean;
  dietBreakReason: string | null;
}

export function roundToNearest50(kcal: number): number {
  return Math.round(kcal / 50) * 50;
}

/**
 * Mifflin-St Jeor (1990): 10*kg + 6.25*cm - 5*age + 5 (male) / - 161 (female)
 */
export function calculateMifflinStJeor(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: SexModel,
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

/**
 * Katch-McArdle: 370 + 21.6 * LBM_kg
 * Used when measured body fat % is supplied.
 */
export function calculateKatchMcArdle(weightKg: number, bodyFatPercent: number): number {
  const clampedBf = Math.min(60, Math.max(4, bodyFatPercent));
  const lbmKg = weightKg * (1 - clampedBf / 100);
  return 370 + 21.6 * lbmKg;
}

function resolveCalorieDelta(goal: PhysiqueGoal, weightKg: number, tdee: number): {
  delta: number;
  rateNote: string;
} {
  switch (goal) {
    case 'fat_loss': {
      // Lean-mass-sparing 0.5% to 0.7% body weight/week (~7700 kcal per kg tissue; 0.7% benchmark)
      const weeklyLossKg = weightKg * 0.007;
      const rawDeficit = Math.round((weeklyLossKg * 7700) / 7);
      // Safe guardrail: cap deficit at 650 kcal and keep minimum 1,300 kcal
      const cappedDeficit = Math.min(650, Math.max(300, rawDeficit));
      const safeTarget = Math.max(1300, roundToNearest50(tdee - cappedDeficit));
      const actualDelta = safeTarget - roundToNearest50(tdee);
      return {
        delta: actualDelta,
        rateNote: 'Target 0.5% to 0.7% body weight loss per week to preserve lean tissue',
      };
    }
    case 'lean_hypertrophy':
    case 'strength_power':
      return {
        delta: 300,
        rateNote: 'Conservative +250 to +350 kcal surplus paired with progressive overload',
      };
    case 'recomposition':
      return {
        delta: -150,
        rateNote: 'Slight ~150 kcal deficit or near-maintenance for gradual recomposition',
      };
    case 'endurance':
      return {
        delta: 0,
        rateNote: 'Weight-maintenance fueling matched to aerobic training expenditure',
      };
  }
}

export interface CalibrationContext {
  weeksOnPlan?: number;
  continuousDeficitWeeks?: number;
  observedWeeklyWeightChangeKg?: number | null;
  plateauDays?: number;
  avgRecentHunger?: number;
}

export function computeNutritionPlan(
  profile: UserProfile,
  calibration: CalibrationContext = {},
): NutritionPlan {
  const mifflinRaw = calculateMifflinStJeor(
    profile.weightKg,
    profile.heightCm,
    profile.age,
    profile.sex,
  );
  const mifflinBmr = Math.round(mifflinRaw);

  const hasBf = typeof profile.bodyFatPercent === 'number' && profile.bodyFatPercent > 3;
  const katchRaw = hasBf
    ? calculateKatchMcArdle(profile.weightKg, profile.bodyFatPercent!)
    : null;
  const katchBmr = katchRaw !== null ? Math.round(katchRaw) : null;

  const useKatch = Boolean(profile.bodyFatMeasured && katchRaw !== null);
  const selectedBmrRaw = useKatch && katchRaw !== null ? katchRaw : mifflinRaw;
  const selectedBmr = Math.round(selectedBmrRaw);
  const formulaUsed: BmrFormulaUsed = useKatch ? 'katch_mcardle' : 'mifflin_st_jeor';

  const rawTdee = selectedBmrRaw * profile.activityMultiplier;
  const estimatedTdee = Math.round(rawTdee);
  const roundedTdee = roundToNearest50(rawTdee);
  const tdeeBandLow = Math.max(1200, roundedTdee - 100);
  const tdeeBandHigh = roundedTdee + 100;

  const { delta, rateNote } = resolveCalorieDelta(profile.goal, profile.weightKg, rawTdee);

  // 3-week empirical calibration adjustment (+-100 kcal)
  let empiricalShift = 0;
  let calibrationNote =
    'Reassess daily intake after 3 weeks of morning trend weights using a +/-100 kcal empirical adjustment.';

  const weeks = calibration.weeksOnPlan ?? 0;
  if (weeks >= 3 && typeof calibration.observedWeeklyWeightChangeKg === 'number') {
    const obs = calibration.observedWeeklyWeightChangeKg;
    if (profile.goal === 'fat_loss' && obs > -0.15) {
      empiricalShift = -100;
      calibrationNote =
        '3-week trend weight held steady; adjusted target by -100 kcal/day (verify adherence and step count first).';
    } else if (profile.goal === 'fat_loss' && obs < -profile.weightKg * 0.01) {
      empiricalShift = 100;
      calibrationNote =
        'Weight dropped faster than 1%/week; raised target by +100 kcal/day to protect lean mass.';
    } else if (
      (profile.goal === 'lean_hypertrophy' || profile.goal === 'strength_power') &&
      obs < 0.05
    ) {
      empiricalShift = 100;
      calibrationNote =
        '3-week weight trend stayed flat during surplus phase; nudged daily intake +100 kcal.';
    }
  }

  const dailyCalories = Math.max(1300, roundToNearest50(roundedTdee + delta + empiricalShift));

  // Protein rules grounded in Morton (2018), Helms (2014), ISSN (2026)
  let proteinGrams: number;
  if (profile.goal === 'fat_loss') {
    if (hasBf) {
      const lbmKg = profile.weightKg * (1 - profile.bodyFatPercent! / 100);
      proteinGrams = Math.round(lbmKg * 2.4); // 2.3 to 3.1 g/kg LBM
    } else {
      proteinGrams = Math.round(profile.weightKg * 2.1); // 1.9 to 2.6 g/kg BW
    }
  } else if (profile.goal === 'recomposition') {
    proteinGrams = Math.round(profile.weightKg * 2.0); // 1.8 to 2.2 g/kg BW
  } else if (profile.goal === 'endurance') {
    proteinGrams = Math.round(profile.weightKg * 1.7);
  } else {
    // Lean hypertrophy / strength (1.6 to 2.2 g/kg BW; 1.9 g/kg benchmark)
    proteinGrams = Math.round(profile.weightKg * 1.9);
  }

  // Fat floor >= 0.7 g/kg BW (~20 to 25% kcal in cut, ~25% kcal in bulk/recomp)
  const fatFloorGrams = Math.ceil(profile.weightKg * 0.7);
  const targetFatShare = profile.goal === 'fat_loss' ? 0.27 : 0.25;
  const fatFromCalories = Math.round((dailyCalories * targetFatShare) / 9);
  const fatGrams = Math.max(fatFloorGrams, fatFromCalories);

  // Remaining calories to performance carbohydrates (floor >= 80g)
  const remainingKcal = dailyCalories - proteinGrams * 4 - fatGrams * 9;
  const carbsGrams = Math.max(80, Math.round(remainingKcal / 4));

  const fiberGrams = Math.max(22, Math.round((dailyCalories / 1000) * 14));
  const hydrationLiters = Math.round((profile.weightKg * 0.035 + 0.4) * 10) / 10;

  // Periodic diet break trigger: 8-10 continuous deficit weeks OR 14+ day plateau + hunger >= 4
  const deficitWeeks = calibration.continuousDeficitWeeks ?? 0;
  const plateauDays = calibration.plateauDays ?? 0;
  const avgHunger = calibration.avgRecentHunger ?? 0;

  let dietBreakSuggested = false;
  let dietBreakReason: string | null = null;
  if (profile.goal === 'fat_loss') {
    if (deficitWeeks >= 8) {
      dietBreakSuggested = true;
      dietBreakReason =
        'You have completed 8+ continuous deficit weeks. Consider a 1-week maintenance diet break to ease hunger signaling and NEAT fatigue.';
    } else if (plateauDays >= 14 && avgHunger >= 4) {
      dietBreakSuggested = true;
      dietBreakReason =
        'Weight plateau of 14+ days paired with elevated logged hunger (>=4/5). A structured 1-week maintenance break is recommended.';
    }
  }

  return {
    formulaUsed,
    mifflinBmr,
    katchBmr,
    selectedBmr,
    estimatedTdee,
    tdeeBandLow,
    tdeeBandHigh,
    dailyCalories,
    calorieDelta: delta + empiricalShift,
    weeklyRateNote: rateNote,
    macros: {
      proteinGrams,
      proteinPerKgBw: Math.round((proteinGrams / profile.weightKg) * 10) / 10,
      carbsGrams,
      fatGrams,
      fiberGrams,
      hydrationLiters,
      mealsPerDay: Math.min(5, Math.max(3, profile.mealsPerDay)),
    },
    calibrationNote,
    dietBreakSuggested,
    dietBreakReason,
  };
}
