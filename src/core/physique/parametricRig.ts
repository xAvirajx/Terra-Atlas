import type {
  PhysiqueBaseline,
  PhysiqueGoal,
  SexModel,
  TrainingModality,
} from '../types/domain';

export interface BiometricRigInput {
  heightCm?: number;
  weightKg?: number;
  bodyFatPercent?: number;
}

export interface PhysiqueParams {
  /** Normalized 0 (very lean) to 1 (higher adiposity) */
  adiposityIndex: number;
  /** Normalized 0 (untrained) to 1 (well-developed) */
  muscleIndex: number;
  /** Skeletal/frame width factor (~0.88 slender to ~1.12 broad) */
  frameScale: number;
  /** Vertical stature aspect multiplier (~0.92 shorter to ~1.08 taller) */
  statureScale: number;
  /** Upper-body emphasis multiplier (-0.15 to +0.28) */
  upperEmphasis: number;
  /** Lower-body emphasis multiplier (-0.10 to +0.28) */
  lowerEmphasis: number;
}

export interface PhysiqueRigPaths {
  /** Canonical viewBox for the realistic anatomical rig */
  viewBox: string;
  /** Closed outer body contour (head-neck-traps-torso-hips-legs-feet symmetric Bezier rig) */
  silhouettePath: string;
  /** Left & right natural tapered arms with deltoid cap, bicep, elbow, forearm, wrist & hand */
  leftArmPath: string;
  rightArmPath: string;
  /** Subtle sculptural torso highlight/contour zone for mineral gradient depth */
  torsoShadingPath: string;
  /** Subtle anatomical contour seams whose opacity scales smoothly with leanness & volume */
  definitionPaths: string[];
  definitionOpacity: number;
  metrics: {
    shoulderToWaistRatio: number;
    estimatedBfDeltaPct: number;
    leanMassDeltaKg: number;
  };
}

const BASELINE_MAP: Record<
  PhysiqueBaseline,
  { adiposity: number; muscle: number; frameScale: number }
> = {
  lean_slender: { adiposity: 0.12, muscle: 0.16, frameScale: 0.89 },
  average_untrained: { adiposity: 0.42, muscle: 0.22, frameScale: 1.0 },
  athletic_active: { adiposity: 0.21, muscle: 0.62, frameScale: 1.04 },
  broad_higher_bf: { adiposity: 0.84, muscle: 0.36, frameScale: 1.13 },
  muscular: { adiposity: 0.22, muscle: 0.88, frameScale: 1.11 },
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function getBaselineParams(
  baseline: PhysiqueBaseline,
  biometrics?: BiometricRigInput,
): PhysiqueParams {
  const b = BASELINE_MAP[baseline] ?? BASELINE_MAP.average_untrained;

  let statureScale = 1.0;
  let adiposityAdjust = 0;
  let frameAdjust = 0;

  if (biometrics?.heightCm && biometrics.heightCm > 0) {
    // Map 152cm..196cm smoothly to 0.93..1.07 vertical stature factor
    statureScale = clamp(1 + (biometrics.heightCm - 174) / 310, 0.93, 1.07);
  }

  if (
    biometrics?.heightCm &&
    biometrics.heightCm > 0 &&
    biometrics?.weightKg &&
    biometrics.weightKg > 0
  ) {
    const hm = biometrics.heightCm / 100;
    const bmi = biometrics.weightKg / (hm * hm);
    // Modulate soft tissue & frame subtly around BMI 22.5
    const bmiOffset = clamp((bmi - 22.5) / 18, -0.22, 0.34);
    adiposityAdjust += bmiOffset * 0.55;
    frameAdjust += bmiOffset * 0.14;
  }

  if (typeof biometrics?.bodyFatPercent === 'number' && biometrics.bodyFatPercent > 3) {
    const bfNorm = clamp((biometrics.bodyFatPercent - 8) / 32, 0, 1);
    // Blend measured/estimated BF% smoothly with baseline preset
    adiposityAdjust = bfNorm * 0.65 + (b.adiposity + adiposityAdjust) * 0.35 - b.adiposity;
  }

  return {
    adiposityIndex: clamp(b.adiposity + adiposityAdjust, 0.08, 0.96),
    muscleIndex: b.muscle,
    frameScale: clamp(b.frameScale + frameAdjust, 0.84, 1.2),
    statureScale,
    upperEmphasis: 0,
    lowerEmphasis: 0,
  };
}

/**
 * Computes interpolated physique parameters at week (0..24) driven by goal,
 * modality, biometrics, logged adherence (0..100), and logged training volume.
 */
export function projectPhysiqueParams(
  baseline: PhysiqueBaseline,
  goal: PhysiqueGoal,
  modality: TrainingModality,
  week: number,
  adherencePct = 85,
  upperLoadBias = 0,
  lowerLoadBias = 0,
  biometrics?: BiometricRigInput,
): PhysiqueParams {
  const start = getBaselineParams(baseline, biometrics);
  const clampedWeek = Math.max(0, Math.min(24, week));
  const progress = clampedWeek / 24;
  const adherenceFactor = Math.max(0.25, Math.min(1.05, adherencePct / 100));

  let targetAdiposity = start.adiposityIndex;
  let targetMuscle = start.muscleIndex;

  switch (goal) {
    case 'fat_loss':
      targetAdiposity = Math.max(0.09, start.adiposityIndex - 0.38);
      targetMuscle = Math.min(0.86, start.muscleIndex + 0.09);
      break;
    case 'recomposition':
      targetAdiposity = Math.max(0.11, start.adiposityIndex - 0.25);
      targetMuscle = Math.min(0.9, start.muscleIndex + 0.26);
      break;
    case 'lean_hypertrophy':
    case 'strength_power':
      targetAdiposity = Math.min(0.62, start.adiposityIndex + 0.04);
      targetMuscle = Math.min(0.96, start.muscleIndex + 0.38);
      break;
    case 'endurance':
      targetAdiposity = Math.max(0.1, start.adiposityIndex - 0.23);
      targetMuscle = Math.min(0.76, start.muscleIndex + 0.14);
      break;
  }

  // Nonlinear biological adaptation curve
  const curve = 1 - Math.pow(1 - progress, 1.35);
  const effectiveProgress = curve * adherenceFactor;

  const modalityUpper =
    modality === 'calisthenics' || modality === 'commercial_gym' || modality === 'hybrid'
      ? 0.07
      : 0.02;
  const modalityLower = modality === 'cardio' ? 0.06 : 0.05;

  return {
    adiposityIndex:
      start.adiposityIndex + (targetAdiposity - start.adiposityIndex) * effectiveProgress,
    muscleIndex: start.muscleIndex + (targetMuscle - start.muscleIndex) * effectiveProgress,
    frameScale: start.frameScale,
    statureScale: start.statureScale,
    upperEmphasis: (modalityUpper + upperLoadBias) * effectiveProgress,
    lowerEmphasis: (modalityLower + lowerLoadBias) * effectiveProgress,
  };
}

function fmt(n: number): string {
  return n.toFixed(1);
}

/**
 * Generates realistic, anatomically proportioned matched-point closed SVG contours
 * in canonical viewBox "0 0 360 540" (L-006 strict topology parity).
 */
export function buildParametricPhysiquePaths(
  sex: SexModel,
  params: PhysiqueParams,
  baseline: PhysiqueParams,
): PhysiqueRigPaths {
  const cx = 180;
  const m = params.muscleIndex;
  const a = params.adiposityIndex;
  const f = params.frameScale;
  const s = params.statureScale;
  const isMale = sex === 'male';

  // Vertical landmarks scaled gently around center Y=260 for stature responsiveness
  const vy = (baseY: number) => 260 + (baseY - 260) * s;

  const headTop = vy(26);
  const templeY = vy(44);
  const jawY = vy(68);
  const chinY = vy(82);
  const neckBaseY = vy(97);
  const trapY = vy(107);
  const shoulderY = vy(122);
  const armpitY = vy(156);
  const chestY = vy(164);
  const ribY = vy(194);
  const waistY = vy(226);
  const hipY = vy(262);
  const trochanterY = vy(286);
  const crotchY = vy(288);
  const midThighY = vy(334);
  const kneeY = vy(386);
  const calfY = vy(424);
  const ankleY = vy(484);
  const footY = vy(506);

  // Horizontal anatomical half-widths
  const headW = (isMale ? 21.5 : 20) * (0.97 + f * 0.03);
  const jawW = (isMale ? 17.5 : 15) * (1 + a * 0.08);
  const neckW = ((isMale ? 16 : 13) + m * (isMale ? 4.5 : 2.2) + a * 2.4) * f;

  // Shoulders & Torso
  const shoulderW =
    ((isMale ? 55 : 44.5) + m * (isMale ? 18 : 11) + params.upperEmphasis * 16 + a * 4.5) * f;
  const armpitW =
    ((isMale ? 43 : 35.5) + m * (isMale ? 11.5 : 6.5) + params.upperEmphasis * 10 + a * 4) * f;
  const chestW =
    ((isMale ? 44.5 : 38.5) + m * (isMale ? 12.5 : 6) + params.upperEmphasis * 9 + a * 6.5) * f;
  const ribW = ((isMale ? 38 : 31.5) + m * (isMale ? 7 : 3.5) + a * 12) * f;
  const waistW = ((isMale ? 34.5 : 27.5) + a * (isMale ? 23.5 : 19) + m * 2.2) * f;
  const hipW =
    ((isMale ? 41.5 : 48.5) + a * (isMale ? 16.5 : 18.5) + m * (isMale ? 4.5 : 8) + params.lowerEmphasis * 9) *
    f;

  // Lower body leg widths (measured relative to leg centerline offset legCx)
  const legGapInnerCrotch = isMale ? 4.5 : 5;
  const legCx = isMale ? 23.5 : 25.5;
  const outerThighX = hipW + a * 3 + m * (isMale ? 4 : 5) + params.lowerEmphasis * 5;
  const midThighOuterX = legCx + (isMale ? 18.5 : 20) + m * 6.5 + a * 6.5 + params.lowerEmphasis * 4.5;
  const kneeOuterX = legCx + (isMale ? 12.5 : 12.5) + m * 2 + a * 2.5;
  const calfOuterX = legCx + (isMale ? 15.5 : 15) + m * 5 + a * 3 + params.lowerEmphasis * 3.5;
  const ankleOuterX = legCx + 7.5 + a * 1.2;
  const footOuterX = legCx + 14.5 + a * 1;
  const footInnerX = legCx - 7.5;
  const ankleInnerX = legCx - 6.5;
  const calfInnerX = legCx - (10.5 + m * 2.8 + a * 2);
  const kneeInnerX = legCx - (9.5 + a * 1.5);
  const thighInnerX = legGapInnerCrotch + 3.5 + a * 1.5;

  // Exact matched-point closed silhouette (Head -> Neck -> Traps -> Torso -> Legs -> Feet -> Mirror)
  const silhouettePath = [
    `M ${fmt(cx)} ${fmt(headTop)}`,
    // Right head cranium -> temple -> jaw -> chin
    `C ${fmt(cx + headW * 0.72)} ${fmt(headTop)} ${fmt(cx + headW)} ${fmt(templeY - 6)} ${fmt(cx + headW)} ${fmt(templeY + 6)}`,
    `C ${fmt(cx + headW)} ${fmt(jawY - 8)} ${fmt(cx + jawW + 2)} ${fmt(jawY - 2)} ${fmt(cx + jawW)} ${fmt(jawY)}`,
    `C ${fmt(cx + jawW * 0.72)} ${fmt(chinY - 4)} ${fmt(cx + 8)} ${fmt(chinY)} ${fmt(cx + neckW * 0.84)} ${fmt(chinY - 1)}`,
    // Right neck sternocleidomastoid -> trapezius slope -> acromion shoulder edge
    `C ${fmt(cx + neckW * 0.9)} ${fmt(neckBaseY - 4)} ${fmt(cx + neckW * 1.05)} ${fmt(trapY - 4)} ${fmt(cx + neckW * 1.45)} ${fmt(trapY)}`,
    `C ${fmt(cx + shoulderW * 0.56)} ${fmt(trapY + 5)} ${fmt(cx + shoulderW * 0.86)} ${fmt(shoulderY - 8)} ${fmt(cx + armpitW + 6)} ${fmt(shoulderY + 6)}`,
    // Right armpit fold -> ribcage -> waist -> hip -> trochanter
    `C ${fmt(cx + armpitW + 2)} ${fmt(armpitY - 12)} ${fmt(cx + chestW + 2)} ${fmt(chestY - 4)} ${fmt(cx + chestW)} ${fmt(chestY)}`,
    `C ${fmt(cx + chestW - 1)} ${fmt(ribY - 12)} ${fmt(cx + ribW + 2)} ${fmt(ribY)} ${fmt(cx + ribW)} ${fmt(ribY + 4)}`,
    `C ${fmt(cx + ribW - 1)} ${fmt(waistY - 14)} ${fmt(cx + waistW + 1)} ${fmt(waistY - 8)} ${fmt(cx + waistW)} ${fmt(waistY)}`,
    `C ${fmt(cx + waistW + 2)} ${fmt(waistY + 14)} ${fmt(cx + hipW - 2)} ${fmt(hipY - 14)} ${fmt(cx + hipW)} ${fmt(hipY)}`,
    `C ${fmt(cx + hipW + 2)} ${fmt(trochanterY - 10)} ${fmt(cx + outerThighX + 2)} ${fmt(trochanterY)} ${fmt(cx + outerThighX)} ${fmt(trochanterY + 8)}`,
    // Right outer thigh quad sweep -> knee -> gastrocnemius calf -> ankle -> foot
    `C ${fmt(cx + outerThighX - 1)} ${fmt(midThighY - 14)} ${fmt(cx + midThighOuterX + 3)} ${fmt(midThighY)} ${fmt(cx + midThighOuterX)} ${fmt(midThighY + 12)}`,
    `C ${fmt(cx + midThighOuterX - 4)} ${fmt(kneeY - 18)} ${fmt(cx + kneeOuterX + 2)} ${fmt(kneeY - 8)} ${fmt(cx + kneeOuterX)} ${fmt(kneeY)}`,
    `C ${fmt(cx + kneeOuterX + 1)} ${fmt(calfY - 18)} ${fmt(cx + calfOuterX + 2)} ${fmt(calfY - 8)} ${fmt(cx + calfOuterX)} ${fmt(calfY)}`,
    `C ${fmt(cx + calfOuterX - 2)} ${fmt(calfY + 24)} ${fmt(cx + ankleOuterX + 2)} ${fmt(ankleY - 16)} ${fmt(cx + ankleOuterX)} ${fmt(ankleY)}`,
    `C ${fmt(cx + ankleOuterX + 3)} ${fmt(ankleY + 10)} ${fmt(cx + footOuterX + 2)} ${fmt(footY - 6)} ${fmt(cx + footOuterX)} ${fmt(footY)}`,
    // Right foot plantar contour -> inner ankle
    `C ${fmt(cx + footOuterX - 6)} ${fmt(footY + 4)} ${fmt(cx + footInnerX + 6)} ${fmt(footY + 4)} ${fmt(cx + footInnerX)} ${fmt(footY - 2)}`,
    `C ${fmt(cx + footInnerX - 1)} ${fmt(ankleY + 10)} ${fmt(cx + ankleInnerX)} ${fmt(ankleY + 4)} ${fmt(cx + ankleInnerX)} ${fmt(ankleY)}`,
    // Right inner calf -> inner knee -> inner thigh -> crotch
    `C ${fmt(cx + ankleInnerX - 2)} ${fmt(ankleY - 20)} ${fmt(cx + calfInnerX - 2)} ${fmt(calfY + 16)} ${fmt(cx + calfInnerX)} ${fmt(calfY)}`,
    `C ${fmt(cx + calfInnerX + 1)} ${fmt(calfY - 18)} ${fmt(cx + kneeInnerX - 1)} ${fmt(kneeY + 10)} ${fmt(cx + kneeInnerX)} ${fmt(kneeY)}`,
    `C ${fmt(cx + kneeInnerX - 2)} ${fmt(midThighY + 22)} ${fmt(cx + thighInnerX + 2)} ${fmt(midThighY - 12)} ${fmt(cx + thighInnerX)} ${fmt(crotchY + 18)}`,
    `C ${fmt(cx + legGapInnerCrotch + 2)} ${fmt(crotchY + 6)} ${fmt(cx + 2)} ${fmt(crotchY)} ${fmt(cx)} ${fmt(crotchY)}`,
    // Mirror left inner leg -> left foot
    `C ${fmt(cx - 2)} ${fmt(crotchY)} ${fmt(cx - legGapInnerCrotch - 2)} ${fmt(crotchY + 6)} ${fmt(cx - thighInnerX)} ${fmt(crotchY + 18)}`,
    `C ${fmt(cx - thighInnerX - 2)} ${fmt(midThighY - 12)} ${fmt(cx - kneeInnerX + 2)} ${fmt(midThighY + 22)} ${fmt(cx - kneeInnerX)} ${fmt(kneeY)}`,
    `C ${fmt(cx - kneeInnerX + 1)} ${fmt(kneeY + 10)} ${fmt(cx - calfInnerX - 1)} ${fmt(calfY - 18)} ${fmt(cx - calfInnerX)} ${fmt(calfY)}`,
    `C ${fmt(cx - calfInnerX + 2)} ${fmt(calfY + 16)} ${fmt(cx - ankleInnerX + 2)} ${fmt(ankleY - 20)} ${fmt(cx - ankleInnerX)} ${fmt(ankleY)}`,
    `C ${fmt(cx - ankleInnerX)} ${fmt(ankleY + 4)} ${fmt(cx - footInnerX + 1)} ${fmt(ankleY + 10)} ${fmt(cx - footInnerX)} ${fmt(footY - 2)}`,
    `C ${fmt(cx - footInnerX - 6)} ${fmt(footY + 4)} ${fmt(cx - footOuterX + 6)} ${fmt(footY + 4)} ${fmt(cx - footOuterX)} ${fmt(footY)}`,
    // Left outer ankle -> calf -> knee -> thigh -> hip
    `C ${fmt(cx - footOuterX - 2)} ${fmt(footY - 6)} ${fmt(cx - ankleOuterX - 3)} ${fmt(ankleY + 10)} ${fmt(cx - ankleOuterX)} ${fmt(ankleY)}`,
    `C ${fmt(cx - ankleOuterX - 2)} ${fmt(ankleY - 16)} ${fmt(cx - calfOuterX + 2)} ${fmt(calfY + 24)} ${fmt(cx - calfOuterX)} ${fmt(calfY)}`,
    `C ${fmt(cx - calfOuterX - 2)} ${fmt(calfY - 8)} ${fmt(cx - kneeOuterX - 1)} ${fmt(calfY - 18)} ${fmt(cx - kneeOuterX)} ${fmt(kneeY)}`,
    `C ${fmt(cx - kneeOuterX - 2)} ${fmt(kneeY - 8)} ${fmt(cx - midThighOuterX + 4)} ${fmt(kneeY - 18)} ${fmt(cx - midThighOuterX)} ${fmt(midThighY + 12)}`,
    `C ${fmt(cx - midThighOuterX - 3)} ${fmt(midThighY)} ${fmt(cx - outerThighX + 1)} ${fmt(midThighY - 14)} ${fmt(cx - outerThighX)} ${fmt(trochanterY + 8)}`,
    `C ${fmt(cx - outerThighX - 2)} ${fmt(trochanterY)} ${fmt(cx - hipW - 2)} ${fmt(trochanterY - 10)} ${fmt(cx - hipW)} ${fmt(hipY)}`,
    // Left hip -> waist -> rib -> chest -> shoulder -> trap -> neck -> head
    `C ${fmt(cx - hipW + 2)} ${fmt(hipY - 14)} ${fmt(cx - waistW - 2)} ${fmt(waistY + 14)} ${fmt(cx - waistW)} ${fmt(waistY)}`,
    `C ${fmt(cx - waistW - 1)} ${fmt(waistY - 8)} ${fmt(cx - ribW + 1)} ${fmt(waistY - 14)} ${fmt(cx - ribW)} ${fmt(ribY + 4)}`,
    `C ${fmt(cx - ribW - 2)} ${fmt(ribY)} ${fmt(cx - chestW + 1)} ${fmt(ribY - 12)} ${fmt(cx - chestW)} ${fmt(chestY)}`,
    `C ${fmt(cx - chestW - 2)} ${fmt(chestY - 4)} ${fmt(cx - armpitW - 2)} ${fmt(armpitY - 12)} ${fmt(cx - armpitW - 6)} ${fmt(shoulderY + 6)}`,
    `C ${fmt(cx - shoulderW * 0.86)} ${fmt(shoulderY - 8)} ${fmt(cx - shoulderW * 0.56)} ${fmt(trapY + 5)} ${fmt(cx - neckW * 1.45)} ${fmt(trapY)}`,
    `C ${fmt(cx - neckW * 1.05)} ${fmt(trapY - 4)} ${fmt(cx - neckW * 0.9)} ${fmt(neckBaseY - 4)} ${fmt(cx - neckW * 0.84)} ${fmt(chinY - 1)}`,
    `C ${fmt(cx - 8)} ${fmt(chinY)} ${fmt(cx - jawW * 0.72)} ${fmt(chinY - 4)} ${fmt(cx - jawW)} ${fmt(jawY)}`,
    `C ${fmt(cx - jawW - 2)} ${fmt(jawY - 2)} ${fmt(cx - headW)} ${fmt(jawY - 8)} ${fmt(cx - headW)} ${fmt(templeY + 6)}`,
    `C ${fmt(cx - headW)} ${fmt(templeY - 6)} ${fmt(cx - headW * 0.72)} ${fmt(headTop)} ${fmt(cx)} ${fmt(headTop)} Z`,
  ].join(' ');

  // Arm parameters: natural relaxed anatomical stance with rounded deltoid cap, bicep curve, elbow, forearm bulge, wrist & hand
  const armBaseW = ((isMale ? 13.5 : 11) + m * (isMale ? 7.2 : 4.2) + params.upperEmphasis * 5.2 + a * 3.8) * f;
  const deltFlare = armBaseW * (0.98 + m * 0.24);
  const bicepBulge = armBaseW * (1.02 + m * 0.28);
  const forearmBulge = armBaseW * (0.88 + m * 0.16);
  const wristW = armBaseW * 0.52;

  const buildArmPath = (dir: -1 | 1): string => {
    const sxInner = cx + dir * (armpitW + 1);
    const sxCrest = cx + dir * (shoulderW * 0.78);
    const deltX = cx + dir * (shoulderW + deltFlare * 0.48);
    const bicepOuterX = cx + dir * (shoulderW + deltFlare * 0.62 + bicepBulge * 0.28);
    const elbowOuterX = cx + dir * (shoulderW + deltFlare * 0.54 + forearmBulge * 0.24);
    const forearmOuterX = cx + dir * (shoulderW + deltFlare * 0.72 + forearmBulge * 0.56);
    const wristOuterX = cx + dir * (shoulderW + deltFlare * 0.76 + wristW * 0.42);
    const handOuterX = cx + dir * (shoulderW + deltFlare * 0.88 + wristW * 0.65);
    const fingerTipX = cx + dir * (shoulderW + deltFlare * 0.78 + wristW * 0.2);
    const thumbX = cx + dir * (shoulderW + deltFlare * 0.48 - wristW * 0.25);
    const wristInnerX = cx + dir * (shoulderW + deltFlare * 0.62 - wristW * 0.55);
    const forearmInnerX = cx + dir * (shoulderW + deltFlare * 0.46 - forearmBulge * 0.25);
    const elbowInnerX = cx + dir * (armpitW + 11 + a * 1.5);
    const bicepInnerX = cx + dir * (armpitW + 6 + a * 1);

    const deltCrestY = trapY + 11;
    const deltMidY = shoulderY + 18;
    const bicepMidY = vy(176);
    const elbowY = vy(208);
    const forearmMidY = vy(234);
    const wristY = vy(268);
    const handMidY = vy(286);
    const fingerTipY = vy(302);

    return [
      `M ${fmt(sxCrest)} ${fmt(deltCrestY)}`,
      // Rounded deltoid cap -> lateral bicep sweep
      `C ${fmt(cx + dir * (shoulderW + deltFlare * 0.22))} ${fmt(deltCrestY + 4)} ${fmt(deltX)} ${fmt(shoulderY + 4)} ${fmt(deltX)} ${fmt(deltMidY)}`,
      `C ${fmt(deltX + dir * 2)} ${fmt(bicepMidY - 16)} ${fmt(bicepOuterX + dir * 2)} ${fmt(bicepMidY)} ${fmt(elbowOuterX)} ${fmt(elbowY)}`,
      // Elbow -> brachioradialis forearm flare -> wrist
      `C ${fmt(forearmOuterX + dir * 2)} ${fmt(forearmMidY - 12)} ${fmt(forearmOuterX + dir * 2)} ${fmt(forearmMidY + 6)} ${fmt(wristOuterX)} ${fmt(wristY)}`,
      // Hand outer edge -> fingertips -> thumb -> inner wrist
      `C ${fmt(handOuterX + dir * 2)} ${fmt(handMidY - 4)} ${fmt(handOuterX)} ${fmt(handMidY + 8)} ${fmt(fingerTipX)} ${fmt(fingerTipY)}`,
      `C ${fmt(fingerTipX - dir * 5)} ${fmt(fingerTipY - 2)} ${fmt(thumbX)} ${fmt(handMidY + 2)} ${fmt(thumbX)} ${fmt(handMidY - 8)}`,
      `C ${fmt(thumbX + dir * 1)} ${fmt(wristY + 5)} ${fmt(wristInnerX)} ${fmt(wristY + 2)} ${fmt(wristInnerX)} ${fmt(wristY)}`,
      // Inner forearm -> elbow crease -> inner bicep -> armpit anchor
      `C ${fmt(forearmInnerX)} ${fmt(forearmMidY + 4)} ${fmt(elbowInnerX - dir * 2)} ${fmt(elbowY + 10)} ${fmt(elbowInnerX)} ${fmt(elbowY)}`,
      `C ${fmt(elbowInnerX - dir * 2)} ${fmt(bicepMidY + 12)} ${fmt(bicepInnerX)} ${fmt(bicepMidY - 8)} ${fmt(sxInner)} ${fmt(armpitY)}`,
      `C ${fmt(sxInner + dir * 4)} ${fmt(shoulderY + 12)} ${fmt(sxCrest - dir * 4)} ${fmt(deltCrestY + 6)} ${fmt(sxCrest)} ${fmt(deltCrestY)} Z`,
    ].join(' ');
  };

  const leftArmPath = buildArmPath(-1);
  const rightArmPath = buildArmPath(1);

  // Subtle internal torso sculptural shading region (clavicles -> chest -> taper -> iliac)
  const torsoShadingPath = [
    `M ${fmt(cx)} ${fmt(trapY + 14)}`,
    `C ${fmt(cx + shoulderW * 0.45)} ${fmt(trapY + 18)} ${fmt(cx + chestW * 0.85)} ${fmt(shoulderY + 12)} ${fmt(cx + chestW * 0.82)} ${fmt(chestY)}`,
    `C ${fmt(cx + chestW * 0.72)} ${fmt(ribY)} ${fmt(cx + waistW * 0.74)} ${fmt(waistY)} ${fmt(cx + hipW * 0.64)} ${fmt(hipY)}`,
    `C ${fmt(cx + hipW * 0.3)} ${fmt(crotchY - 6)} ${fmt(cx - hipW * 0.3)} ${fmt(crotchY - 6)} ${fmt(cx - hipW * 0.64)} ${fmt(hipY)}`,
    `C ${fmt(cx - waistW * 0.74)} ${fmt(waistY)} ${fmt(cx - chestW * 0.72)} ${fmt(ribY)} ${fmt(cx - chestW * 0.82)} ${fmt(chestY)}`,
    `C ${fmt(cx - chestW * 0.85)} ${fmt(shoulderY + 12)} ${fmt(cx - shoulderW * 0.45)} ${fmt(trapY + 18)} ${fmt(cx)} ${fmt(trapY + 14)} Z`,
  ].join(' ');

  // Refined anatomical contour seams (fixed 11-path topology across all states L-006)
  const definitionPaths = [
    // 1-2: Clavicle S-curves from suprasternal notch to acromion
    `M ${fmt(cx - 5)} ${fmt(trapY + 14)} Q ${fmt(cx - shoulderW * 0.34)} ${fmt(trapY + 11)} ${fmt(cx - shoulderW * 0.68)} ${fmt(shoulderY - 1)}`,
    `M ${fmt(cx + 5)} ${fmt(trapY + 14)} Q ${fmt(cx + shoulderW * 0.34)} ${fmt(trapY + 11)} ${fmt(cx + shoulderW * 0.68)} ${fmt(shoulderY - 1)}`,
    // 3-4: Pectoral / sub-thoracic contour
    `M ${fmt(cx - 4)} ${fmt(chestY + 7)} Q ${fmt(cx - chestW * 0.44)} ${fmt(chestY + (isMale ? 12 : 15))} ${fmt(cx - chestW * 0.8)} ${fmt(chestY - 4)}`,
    `M ${fmt(cx + 4)} ${fmt(chestY + 7)} Q ${fmt(cx + chestW * 0.44)} ${fmt(chestY + (isMale ? 12 : 15))} ${fmt(cx + chestW * 0.8)} ${fmt(chestY - 4)}`,
    // 5: Linea alba core midline
    `M ${fmt(cx)} ${fmt(chestY + 16)} L ${fmt(cx)} ${fmt(hipY - 8)}`,
    // 6-7: Rectus / oblique framing taper
    `M ${fmt(cx - waistW * 0.48)} ${fmt(ribY - 4)} Q ${fmt(cx - waistW * 0.42)} ${fmt(waistY)} ${fmt(cx - waistW * 0.48)} ${fmt(hipY - 12)}`,
    `M ${fmt(cx + waistW * 0.48)} ${fmt(ribY - 4)} Q ${fmt(cx + waistW * 0.42)} ${fmt(waistY)} ${fmt(cx + waistW * 0.48)} ${fmt(hipY - 12)}`,
    // 8-9: Deltoid-bicep separation seam
    `M ${fmt(cx - shoulderW * 0.8)} ${fmt(shoulderY + 18)} Q ${fmt(cx - shoulderW * 0.96)} ${fmt(shoulderY + 28)} ${fmt(cx - armpitW - 8)} ${fmt(armpitY - 2)}`,
    `M ${fmt(cx + shoulderW * 0.8)} ${fmt(shoulderY + 18)} Q ${fmt(cx + shoulderW * 0.96)} ${fmt(shoulderY + 28)} ${fmt(cx + armpitW + 8)} ${fmt(armpitY - 2)}`,
    // 10-11: Quadriceps / vastus medialis sweep
    `M ${fmt(cx - legCx - 3)} ${fmt(trochanterY + 20)} Q ${fmt(cx - legCx - 11 - m * 3)} ${fmt(midThighY + 10)} ${fmt(cx - legCx - 2)} ${fmt(kneeY - 14)}`,
    `M ${fmt(cx + legCx + 3)} ${fmt(trochanterY + 20)} Q ${fmt(cx + legCx + 11 + m * 3)} ${fmt(midThighY + 10)} ${fmt(cx + legCx + 2)} ${fmt(kneeY - 14)}`,
  ];

  const definitionOpacity = clamp(0.14 + m * 0.36 + (1 - a) * 0.32 - 0.1, 0.12, 0.72);

  const shoulderToWaistRatio = Math.round((shoulderW / waistW) * 100) / 100;
  const estimatedBfDeltaPct = Math.round((a - baseline.adiposityIndex) * 18 * 10) / 10;
  const leanMassDeltaKg = Math.round((m - baseline.muscleIndex) * 10 * 10) / 10;

  return {
    viewBox: '0 0 360 540',
    silhouettePath,
    leftArmPath,
    rightArmPath,
    torsoShadingPath,
    definitionPaths,
    definitionOpacity,
    metrics: {
      shoulderToWaistRatio,
      estimatedBfDeltaPct,
      leanMassDeltaKg,
    },
  };
}
