import type {
  PhysiqueBaseline,
  PhysiqueGoal,
  SexModel,
  TrainingModality,
} from '../types/domain';

export interface PhysiqueParams {
  /** Normalized 0 (very lean) to 1 (higher adiposity) */
  adiposityIndex: number;
  /** Normalized 0 (untrained) to 1 (well-developed) */
  muscleIndex: number;
  /** Upper-body emphasis multiplier (-0.15 to +0.25) */
  upperEmphasis: number;
  /** Lower-body emphasis multiplier (-0.1 to +0.25) */
  lowerEmphasis: number;
}

export interface PhysiqueRigPaths {
  /** Closed outer body contour (head-neck-shoulders-torso-legs symmetric Bezier rig) */
  silhouettePath: string;
  /** Left & right outer arm contour paths */
  leftArmPath: string;
  rightArmPath: string;
  /** Subtle anatomical definition strokes whose opacity tracks leanness & volume */
  definitionPaths: string[];
  definitionOpacity: number;
  metrics: {
    shoulderToWaistRatio: number;
    estimatedBfDeltaPct: number;
    leanMassDeltaKg: number;
  };
}

const BASELINE_MAP: Record<PhysiqueBaseline, { adiposity: number; muscle: number }> = {
  lean_slender: { adiposity: 0.16, muscle: 0.18 },
  average_untrained: { adiposity: 0.44, muscle: 0.24 },
  athletic_active: { adiposity: 0.28, muscle: 0.54 },
  broad_higher_bf: { adiposity: 0.78, muscle: 0.36 },
  muscular: { adiposity: 0.32, muscle: 0.78 },
};

export function getBaselineParams(baseline: PhysiqueBaseline): PhysiqueParams {
  const b = BASELINE_MAP[baseline] ?? BASELINE_MAP.average_untrained;
  return {
    adiposityIndex: b.adiposity,
    muscleIndex: b.muscle,
    upperEmphasis: 0,
    lowerEmphasis: 0,
  };
}

/**
 * Computes interpolated physique parameters at week (0..24) driven by goal,
 * modality, logged adherence (0..100), and logged training volume.
 */
export function projectPhysiqueParams(
  baseline: PhysiqueBaseline,
  goal: PhysiqueGoal,
  modality: TrainingModality,
  week: number,
  adherencePct = 85,
  upperLoadBias = 0,
  lowerLoadBias = 0,
): PhysiqueParams {
  const start = getBaselineParams(baseline);
  const clampedWeek = Math.max(0, Math.min(24, week));
  const progress = clampedWeek / 24; // 0 to 1
  const adherenceFactor = Math.max(0.25, Math.min(1.05, adherencePct / 100));

  let targetAdiposity = start.adiposityIndex;
  let targetMuscle = start.muscleIndex;

  switch (goal) {
    case 'fat_loss':
      targetAdiposity = Math.max(0.12, start.adiposityIndex - 0.38);
      targetMuscle = Math.min(0.85, start.muscleIndex + 0.08);
      break;
    case 'recomposition':
      targetAdiposity = Math.max(0.14, start.adiposityIndex - 0.24);
      targetMuscle = Math.min(0.88, start.muscleIndex + 0.24);
      break;
    case 'lean_hypertrophy':
    case 'strength_power':
      targetAdiposity = Math.min(0.6, start.adiposityIndex + 0.05);
      targetMuscle = Math.min(0.95, start.muscleIndex + 0.38);
      break;
    case 'endurance':
      targetAdiposity = Math.max(0.12, start.adiposityIndex - 0.22);
      targetMuscle = Math.min(0.75, start.muscleIndex + 0.12);
      break;
  }

  // Nonlinear realistic biological adaptation curve (faster initial neural/fluid then steady tissue remodeling)
  const curve = 1 - Math.pow(1 - progress, 1.35);
  const effectiveProgress = curve * adherenceFactor;

  const modalityUpper = modality === 'calisthenics' || modality === 'commercial_gym' ? 0.06 : 0;
  const modalityLower = modality === 'cardio' ? 0.04 : 0.05;

  return {
    adiposityIndex: start.adiposityIndex + (targetAdiposity - start.adiposityIndex) * effectiveProgress,
    muscleIndex: start.muscleIndex + (targetMuscle - start.muscleIndex) * effectiveProgress,
    upperEmphasis: (modalityUpper + upperLoadBias) * effectiveProgress,
    lowerEmphasis: (modalityLower + lowerLoadBias) * effectiveProgress,
  };
}

function fmt(n: number): string {
  return n.toFixed(1);
}

/**
 * Generates matched-point closed SVG contours in viewBox "0 0 320 480" (L-006).
 * Identical SVG command topology and point ordering across all inputs so transitions
 * never invert or twist.
 */
export function buildParametricPhysiquePaths(
  sex: SexModel,
  params: PhysiqueParams,
  baseline: PhysiqueParams,
): PhysiqueRigPaths {
  const cx = 160;
  const m = params.muscleIndex;
  const a = params.adiposityIndex;
  const isMale = sex === 'male';

  // Calibrated anatomical half-widths
  const shoulderW = (isMale ? 54 : 44) + m * (isMale ? 17 : 10) + params.upperEmphasis * 14 + a * 4;
  const chestW = (isMale ? 44 : 38) + m * (isMale ? 12 : 6) + a * 6;
  const waistW = (isMale ? 34 : 28) + a * (isMale ? 22 : 17) + m * 2.5;
  const hipW = (isMale ? 39 : 46) + a * (isMale ? 16 : 17) + m * (isMale ? 4 : 7) + params.lowerEmphasis * 10;
  const thighW = (isMale ? 21 : 23) + m * 7 + a * 8 + params.lowerEmphasis * 6;
  const calfW = 12 + m * 3.5 + a * 2.5;
  const armW = (isMale ? 14 : 11.5) + m * (isMale ? 7.5 : 4.5) + params.upperEmphasis * 5 + a * 4;

  // Fixed vertical landmarks
  const headTop = 28;
  const chinY = 74;
  const trapY = 92;
  const shoulderY = 108;
  const chestY = 152;
  const waistY = 208;
  const hipY = 250;
  const crotchY = 266;
  const kneeY = 356;
  const calfY = 388;
  const ankleY = 442;

  // Exact matched-point closed silhouette (identical command sequence for Male & Female, Week 0..24)
  const silhouettePath = [
    `M ${fmt(cx)} ${fmt(headTop)}`,
    // Right side head & neck
    `C ${fmt(cx + 18)} ${fmt(headTop)} ${fmt(cx + 21)} ${fmt(chinY - 14)} ${fmt(cx + 13)} ${fmt(chinY)}`,
    `C ${fmt(cx + 13)} ${fmt(trapY - 8)} ${fmt(cx + 24)} ${fmt(trapY)} ${fmt(cx + shoulderW)} ${fmt(shoulderY)}`,
    // Right shoulder -> torso -> waist -> hip
    `C ${fmt(cx + shoulderW + 5)} ${fmt(shoulderY + 18)} ${fmt(cx + chestW + 4)} ${fmt(chestY - 12)} ${fmt(cx + chestW)} ${fmt(chestY)}`,
    `C ${fmt(cx + chestW - 2)} ${fmt(chestY + 22)} ${fmt(cx + waistW + 2)} ${fmt(waistY - 18)} ${fmt(cx + waistW)} ${fmt(waistY)}`,
    `C ${fmt(cx + waistW + 2)} ${fmt(waistY + 16)} ${fmt(cx + hipW + 2)} ${fmt(hipY - 14)} ${fmt(cx + hipW)} ${fmt(hipY)}`,
    // Right outer thigh -> knee -> calf -> ankle
    `C ${fmt(cx + hipW + 1)} ${fmt(hipY + 26)} ${fmt(cx + 20 + thighW)} ${fmt(kneeY - 26)} ${fmt(cx + 19 + thighW * 0.56)} ${fmt(kneeY)}`,
    `C ${fmt(cx + 19 + calfW * 0.9)} ${fmt(calfY - 12)} ${fmt(cx + 19 + calfW * 0.85)} ${fmt(calfY)} ${fmt(cx + 18 + 6)} ${fmt(ankleY)}`,
    // Right foot base -> inner ankle
    `L ${fmt(cx + 10)} ${fmt(ankleY)}`,
    // Right inner calf -> inner thigh -> crotch
    `C ${fmt(cx + 11)} ${fmt(calfY)} ${fmt(cx + 9)} ${fmt(kneeY)} ${fmt(cx + 6)} ${fmt(crotchY + 12)}`,
    `L ${fmt(cx)} ${fmt(crotchY)}`,
    // Mirror left inner leg -> left ankle
    `L ${fmt(cx - 6)} ${fmt(crotchY + 12)}`,
    `C ${fmt(cx - 9)} ${fmt(kneeY)} ${fmt(cx - 11)} ${fmt(calfY)} ${fmt(cx - 10)} ${fmt(ankleY)}`,
    // Left foot base -> outer ankle
    `L ${fmt(cx - 18 - 6)} ${fmt(ankleY)}`,
    // Left outer calf -> knee -> thigh -> hip
    `C ${fmt(cx - 19 - calfW * 0.85)} ${fmt(calfY)} ${fmt(cx - 19 - calfW * 0.9)} ${fmt(calfY - 12)} ${fmt(cx - 19 - thighW * 0.56)} ${fmt(kneeY)}`,
    `C ${fmt(cx - 20 - thighW)} ${fmt(kneeY - 26)} ${fmt(cx - hipW - 1)} ${fmt(hipY + 26)} ${fmt(cx - hipW)} ${fmt(hipY)}`,
    // Left hip -> waist -> chest -> shoulder -> head
    `C ${fmt(cx - hipW - 2)} ${fmt(hipY - 14)} ${fmt(cx - waistW - 2)} ${fmt(waistY + 16)} ${fmt(cx - waistW)} ${fmt(waistY)}`,
    `C ${fmt(cx - waistW - 2)} ${fmt(waistY - 18)} ${fmt(cx - chestW + 2)} ${fmt(chestY + 22)} ${fmt(cx - chestW)} ${fmt(chestY)}`,
    `C ${fmt(cx - chestW - 4)} ${fmt(chestY - 12)} ${fmt(cx - shoulderW - 5)} ${fmt(shoulderY + 18)} ${fmt(cx - shoulderW)} ${fmt(shoulderY)}`,
    `C ${fmt(cx - 24)} ${fmt(trapY)} ${fmt(cx - 13)} ${fmt(trapY - 8)} ${fmt(cx - 13)} ${fmt(chinY)}`,
    `C ${fmt(cx - 21)} ${fmt(chinY - 14)} ${fmt(cx - 18)} ${fmt(headTop)} ${fmt(cx)} ${fmt(headTop)} Z`,
  ].join(' ');

  // Left arm closed contour
  const lsx = cx - shoulderW;
  const leftArmPath = [
    `M ${fmt(lsx + 3)} ${fmt(shoulderY + 4)}`,
    `C ${fmt(lsx - armW * 0.95)} ${fmt(shoulderY + 16)} ${fmt(lsx - armW * 1.15)} ${fmt(chestY + 24)} ${fmt(lsx - armW * 0.95)} ${fmt(waistY - 10)}`,
    `C ${fmt(lsx - armW * 0.9)} ${fmt(waistY + 20)} ${fmt(lsx - armW * 0.72)} ${fmt(hipY - 6)} ${fmt(lsx - armW * 0.55)} ${fmt(hipY + 8)}`,
    `L ${fmt(lsx - 2)} ${fmt(hipY + 8)}`,
    `C ${fmt(lsx + 1)} ${fmt(waistY + 14)} ${fmt(lsx + 2)} ${fmt(chestY + 20)} ${fmt(lsx + 3)} ${fmt(shoulderY + 4)} Z`,
  ].join(' ');

  // Right arm closed contour
  const rsx = cx + shoulderW;
  const rightArmPath = [
    `M ${fmt(rsx - 3)} ${fmt(shoulderY + 4)}`,
    `C ${fmt(rsx + armW * 0.95)} ${fmt(shoulderY + 16)} ${fmt(rsx + armW * 1.15)} ${fmt(chestY + 24)} ${fmt(rsx + armW * 0.95)} ${fmt(waistY - 10)}`,
    `C ${fmt(rsx + armW * 0.9)} ${fmt(waistY + 20)} ${fmt(rsx + armW * 0.72)} ${fmt(hipY - 6)} ${fmt(rsx + armW * 0.55)} ${fmt(hipY + 8)}`,
    `L ${fmt(rsx + 2)} ${fmt(hipY + 8)}`,
    `C ${fmt(rsx - 1)} ${fmt(waistY + 14)} ${fmt(rsx - 2)} ${fmt(chestY + 20)} ${fmt(rsx - 3)} ${fmt(shoulderY + 4)} Z`,
  ].join(' ');

  // Anatomical definition strokes (clavicles, pectoral contour, linea alba / rectus contour, quad sweep)
  const definitionPaths = [
    // Left & right clavicle / pectoral shelf
    `M ${fmt(cx - 8)} ${fmt(trapY + 22)} Q ${fmt(cx - shoulderW * 0.45)} ${fmt(trapY + 26)} ${fmt(cx - chestW * 0.78)} ${fmt(chestY - 8)}`,
    `M ${fmt(cx + 8)} ${fmt(trapY + 22)} Q ${fmt(cx + shoulderW * 0.45)} ${fmt(trapY + 26)} ${fmt(cx + chestW * 0.78)} ${fmt(chestY - 8)}`,
    // Pectoral lower border
    `M ${fmt(cx - 5)} ${fmt(chestY + 8)} Q ${fmt(cx - chestW * 0.48)} ${fmt(chestY + 14)} ${fmt(cx - chestW * 0.82)} ${fmt(chestY - 2)}`,
    `M ${fmt(cx + 5)} ${fmt(chestY + 8)} Q ${fmt(cx + chestW * 0.48)} ${fmt(chestY + 14)} ${fmt(cx + chestW * 0.82)} ${fmt(chestY - 2)}`,
    // Core midline & subtle oblique taper
    `M ${fmt(cx)} ${fmt(chestY + 16)} L ${fmt(cx)} ${fmt(hipY - 8)}`,
    `M ${fmt(cx - waistW * 0.52)} ${fmt(chestY + 24)} Q ${fmt(cx - waistW * 0.42)} ${fmt(waistY)} ${fmt(cx - waistW * 0.5)} ${fmt(hipY - 12)}`,
    `M ${fmt(cx + waistW * 0.52)} ${fmt(chestY + 24)} Q ${fmt(cx + waistW * 0.42)} ${fmt(waistY)} ${fmt(cx + waistW * 0.5)} ${fmt(hipY - 12)}`,
    // Quad teardrop contour
    `M ${fmt(cx - 19 - thighW * 0.2)} ${fmt(hipY + 34)} Q ${fmt(cx - 19 - thighW * 0.36)} ${fmt(kneeY - 40)} ${fmt(cx - 19 - thighW * 0.14)} ${fmt(kneeY - 14)}`,
    `M ${fmt(cx + 19 + thighW * 0.2)} ${fmt(hipY + 34)} Q ${fmt(cx + 19 + thighW * 0.36)} ${fmt(kneeY - 40)} ${fmt(cx + 19 + thighW * 0.14)} ${fmt(kneeY - 14)}`,
  ];

  // Opacity scales smoothly with leanness (1 - a) and muscle development (m)
  const definitionOpacity = Math.max(0.12, Math.min(0.82, 0.2 + m * 0.42 + (1 - a) * 0.32 - 0.15));

  const shoulderToWaistRatio = Math.round((shoulderW / waistW) * 100) / 100;
  const estimatedBfDeltaPct = Math.round((a - baseline.adiposityIndex) * 18 * 10) / 10;
  const leanMassDeltaKg = Math.round((m - baseline.muscleIndex) * 10 * 10) / 10;

  return {
    silhouettePath,
    leftArmPath,
    rightArmPath,
    definitionPaths,
    definitionOpacity,
    metrics: {
      shoulderToWaistRatio,
      estimatedBfDeltaPct,
      leanMassDeltaKg,
    },
  };
}
