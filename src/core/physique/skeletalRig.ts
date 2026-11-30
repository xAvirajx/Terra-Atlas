import {
  ADIPOSE_BASELINE_WEIGHTS,
  ANSUR_SPECS,
  CANVAS_CX,
  CANVAS_H_PX,
  CANVAS_Y_CROWN,
  CANVAS_Y_SOLE,
} from './constants';
import { clamp } from './physiologyEngine';
import type {
  AnatomicalRegionId,
  AnatomicalRigParams,
  BiologicalSex,
  BodyView,
  PhysiqueInput,
  RegionalMorphVector,
  SkeletalFrame,
  SubsurfaceOpacityMap,
} from './types';
import { buildBodyPaths } from './bezierPathBuilder';

export interface SolvedSoftTissueProfile {
  deltoidOuterX: number;
  latFlareX: number;
  chestOuterX: number;
  waistX: number;
  hipOuterX: number;
  thighOuterR: number;
  thighInnerR: number;
  calfOuterR: number;
  calfInnerR: number;
  rDelt: number;
  rBicep: number;
  rTricep: number;
  rElbow: number;
  rForearm: number;
  rWrist: number;
  trapLiftY: number;
  neckHw: number;
  jawHw: number;
  armAdip: number;
  armTorsoGapPx: number;
  wristHipGapPx: number;
  innerThighGapPx: number;
  abductionDeg: number;
  carryingAngleDeg: number;
  elbowPoint: [number, number];
  wristPoint: [number, number];
  effectiveMusc: Record<AnatomicalRegionId, number>;
  adipose: {
    waist: number;
    chest: number;
    hip: number;
    thigh: number;
    arm: number;
  };
}

/**
 * Builds the immutable ANSUR II + Winter (2009) skeletal landmark frame in canonical
 * 0 0 360 720 viewBox space with allometric height scaling. Strictly invariant Wk 0 -> Wk 24.
 */
export function buildSkeletalFrame(sex: BiologicalSex, heightCm: number): SkeletalFrame {
  const spec = ANSUR_SPECS[sex];
  const hClamped = clamp(heightCm, 140, 215);
  const ratio = hClamped / spec.referenceHeightCm;
  const aspectX = clamp(Math.pow(ratio, -0.45), 0.88, 1.12);
  const headScale = clamp(Math.pow(ratio, -0.55), 0.88, 1.12);

  const yChin = CANVAS_Y_CROWN + (spec.refChinY - CANVAS_Y_CROWN) * headScale;
  const hwAcromion = spec.hwAcromion * aspectX;
  const xShoulderJoint = hwAcromion - (sex === 'male' ? 4.4 : 4.2) * aspectX;

  return {
    cx: CANVAS_CX,
    yCrown: CANVAS_Y_CROWN,
    yChin,
    yNeckBase: spec.yNeckBase,
    yClavicle: spec.yClavicle,
    yAxilla: spec.yAxilla,
    yChest: spec.yChest,
    yIliac: spec.yIliac,
    yWaist: spec.yWaist,
    yTrochanter: spec.yTrochanter,
    yCrotch: spec.yCrotch,
    yElbowBase: spec.yElbowBase,
    yWristBase: spec.yWristBase,
    yFingertipBase: spec.yFingertipBase,
    yKnee: spec.yKnee,
    yAnkle: spec.yAnkle,
    ySole: CANVAS_Y_SOLE,
    hwHead: spec.hwHead * headScale,
    hwNeckBone: spec.hwNeckBone * aspectX,
    hwAcromion,
    hwRibcage: spec.hwRibcage * aspectX,
    hwPelvisBone: spec.hwPelvisBone * aspectX,
    xShoulderJoint,
    yShoulderJoint: spec.yShoulderJoint,
    hwElbowBone: spec.hwElbowBone * aspectX,
    hwWristBone: spec.hwWristBone * aspectX,
    xHipJoint: spec.xHipJoint * aspectX,
    xKneeJoint: spec.xKneeJoint * aspectX,
    xAnkleJoint: spec.xAnkleJoint * aspectX,
    hwKneeBone: spec.hwKneeBone * aspectX,
    hwAnkleBone: spec.hwAnkleBone * aspectX,
    baseAbductionDeg: spec.baseAbductionDeg,
    humerusLengthPx: spec.humerusLengthPx,
    forearmLengthPx: spec.forearmLengthPx,
  };
}

export function subcutaneousAdiposeCurve(sex: BiologicalSex, bfPct: number): number {
  const bfRef = sex === 'male' ? 16.5 : 26.0;
  if (bfPct >= bfRef) {
    return (bfPct - bfRef) / 10;
  }
  return -0.72 * (1 - Math.exp((bfPct - bfRef) / 7.2));
}

function solveTissueProfile(
  input: PhysiqueInput,
  morphVector: RegionalMorphVector,
  skeleton: SkeletalFrame,
  view: BodyView,
  forcedAbductionDeg?: number,
): SolvedSoftTissueProfile {
  const isMale = input.sex === 'male';
  const spec = ANSUR_SPECS[input.sex];
  const aspectX = skeleton.hwAcromion / spec.hwAcromion;

  const effectiveMusc = {} as Record<AnatomicalRegionId, number>;
  for (const key of Object.keys(morphVector.regionalMorph) as AnatomicalRegionId[]) {
    effectiveMusc[key] = (morphVector.regionalMorph[key] ?? 0) + 0.85 * input.baseMuscularity;
  }

  // Baseline BF% curve + dynamic week-w adipose shift
  const zAdip = subcutaneousAdiposeCurve(input.sex, morphVector.projectedBfPct);
  const wBase = ADIPOSE_BASELINE_WEIGHTS[input.sex];
  const aWaist = zAdip * wBase.waist;
  const aChest = zAdip * wBase.chestBack;
  const aHip = zAdip * wBase.hipsGlute;
  const aThigh = zAdip * wBase.thighs;
  const aArm = zAdip * wBase.arms;

  const mTrap = effectiveMusc.neckTraps;
  const mDeltLat = effectiveMusc.deltoidsLateral;
  const mDeltPost = effectiveMusc.deltoidsPosterior;
  const mPecLow = effectiveMusc.pectoralsLower;
  const mLats = effectiveMusc.lats;
  const mBicep = effectiveMusc.biceps;
  const mTricep = effectiveMusc.triceps;
  const mForearm = effectiveMusc.forearms;
  const mCore = effectiveMusc.coreObliques;
  const mGlutes = effectiveMusc.glutes;
  const mQuads = effectiveMusc.quadriceps;
  const mHams = effectiveMusc.hamstrings;
  const mCalves = effectiveMusc.calves;

  const mDeltEff = view === 'posterior' ? 0.55 * mDeltLat + 0.45 * mDeltPost : mDeltLat;
  const deltProtrusion = isMale
    ? Math.max(8.0, 14.5 + 12.0 * mDeltEff + 2.2 * aArm)
    : Math.max(6.0, 10.5 + 8.0 * mDeltEff + 2.2 * aArm);
  const deltoidOuterX = skeleton.hwAcromion + deltProtrusion;

  const latExt = isMale
    ? 5.0 + 13.5 * mLats + 4.5 * mPecLow + 5.5 * aChest
    : 2.5 + 8.5 * mLats + 3.0 * mPecLow + 4.0 * aChest;
  const latFlareX = Math.max(skeleton.hwRibcage + 1.5, skeleton.hwRibcage + latExt);
  const chestOuterX = Math.max(
    skeleton.hwRibcage + 1.0,
    skeleton.hwRibcage + (isMale ? 3.5 + 8.5 * mPecLow + 6.5 * mLats + 5.5 * aChest : 2.0 + 5.0 * mLats + 4.8 * aChest),
  );

  const waistFloor = (isMale ? 0.78 : 0.76) * skeleton.hwRibcage;
  const xWaistBase = (isMale ? 51.0 : 46.8) * aspectX;
  const waistX = Math.max(waistFloor, xWaistBase + 12.5 * aWaist + 2.5 * mCore);

  const hipFloor = skeleton.hwPelvisBone + (isMale ? 1.0 : 1.5);
  const hipOuterX = Math.max(
    hipFloor,
    skeleton.hwPelvisBone +
      (isMale ? 3.0 + 9.0 * mGlutes + 8.5 * aHip : 4.2 + 9.5 * mGlutes + 8.5 * aHip),
  );

  // Leg radii centered around leg axis (Q-angle)
  const rQuadOuterBase = (isMale ? 27.6 : 28.8) * aspectX;
  const thighSweepBonus =
    view === 'posterior'
      ? (isMale ? 8.2 : 7.6) * mHams + (isMale ? 3.5 : 3.2) * mQuads
      : (isMale ? 10.0 : 9.2) * mQuads;
  const thighOuterR = Math.max(
    skeleton.hwKneeBone + 4.0,
    rQuadOuterBase + thighSweepBonus + 6.5 * aThigh,
  );

  const rQuadInnerRaw =
    (isMale ? 22.8 : 24.4) * aspectX + (isMale ? 7.0 : 6.2) * mQuads + 4.5 * aThigh;
  // Inner-Thigh Midline Corridor Guard: strictly >= 1.5 px half-clearance from vertical midline
  const thighInnerR = Math.min(rQuadInnerRaw, skeleton.xHipJoint - 1.5);
  const innerThighGapPx = skeleton.xHipJoint - thighInnerR;

  const calfOuterR = Math.max(
    skeleton.hwAnkleBone + 2.5,
    (isMale ? 16.5 : 16.0) * aspectX + (isMale ? 5.8 : 5.0) * mCalves + 2.2 * aThigh,
  );
  const calfInnerR = Math.max(
    skeleton.hwAnkleBone + 1.5,
    (isMale ? 14.2 : 13.8) * aspectX + (isMale ? 4.4 : 3.8) * mCalves + 1.8 * aThigh,
  );

  // Arm radii along bone normal
  const rDelt = Math.max(12.5, (isMale ? 17.8 : 14.2) * aspectX + (isMale ? 6.2 : 4.2) * mDeltEff + 2.5 * aArm);
  const rBicep = Math.max(
    11.0,
    (isMale ? 15.2 : 12.2) * aspectX + (isMale ? 5.4 : 3.6) * mBicep + 2.4 * aArm,
  );
  const rTricep = Math.max(
    11.5,
    (isMale ? 16.0 : 12.8) * aspectX + (isMale ? 6.0 : 4.0) * mTricep + 2.6 * aArm,
  );
  const rElbow = skeleton.hwElbowBone + Math.max(0.5, 1.4 * aArm);
  const rForearm = Math.max(
    skeleton.hwWristBone + 2.5,
    (isMale ? 14.2 : 11.6) * aspectX + (isMale ? 4.2 : 2.8) * mForearm + 1.6 * aArm,
  );
  const rWrist = skeleton.hwWristBone;

  const trapLiftY = -6.5 * mTrap;
  const neckHw = Math.max(
    skeleton.hwNeckBone - 1.0,
    skeleton.hwNeckBone + 2.8 * mTrap + 1.8 * aChest,
  );
  const jawHw = Math.max(
    skeleton.hwNeckBone + 1.5,
    (isMale ? 23.5 : 21.4) * aspectX + 1.4 * aWaist,
  );

  // Rigid-Link Glenohumeral Abduction Solver (0.000000 px bone-length error)
  const sin0 = Math.sin((skeleton.baseAbductionDeg * Math.PI) / 180);
  const carryRad = (spec.carryingAngleDeg * Math.PI) / 180;
  const minTorsoDaylight = 7.7;
  const minWristHipDaylight = 13.1;

  const requiredSinMid =
    (Math.max(latFlareX, chestOuterX) + minTorsoDaylight + rBicep - skeleton.xShoulderJoint) /
    (0.55 * skeleton.humerusLengthPx);
  const requiredSinElbow =
    (Math.max(waistX, latFlareX * 0.94) + minTorsoDaylight + rElbow - skeleton.xShoulderJoint) /
    skeleton.humerusLengthPx;
  const requiredSinWristApprox =
    (hipOuterX + minWristHipDaylight + rWrist - skeleton.xShoulderJoint - skeleton.forearmLengthPx * Math.sin(carryRad)) /
    (skeleton.humerusLengthPx + skeleton.forearmLengthPx * Math.cos(carryRad));

  const solvedSin =
    typeof forcedAbductionDeg === 'number'
      ? Math.sin((forcedAbductionDeg * Math.PI) / 180)
      : clamp(Math.max(sin0, requiredSinMid, requiredSinElbow, requiredSinWristApprox), sin0, 0.45);

  const thetaRad = Math.asin(clamp(solvedSin, sin0, 0.45));
  const abductionDeg = (thetaRad * 180) / Math.PI;
  const forearmAngleRad = thetaRad + carryRad;

  const elbowX = skeleton.xShoulderJoint + skeleton.humerusLengthPx * Math.sin(thetaRad);
  const elbowY = skeleton.yShoulderJoint + skeleton.humerusLengthPx * Math.cos(thetaRad);
  const wristX = elbowX + skeleton.forearmLengthPx * Math.sin(forearmAngleRad);
  const wristY = elbowY + skeleton.forearmLengthPx * Math.cos(forearmAngleRad);

  const midArmInnerX =
    skeleton.xShoulderJoint + 0.55 * skeleton.humerusLengthPx * Math.sin(thetaRad) - rBicep * Math.cos(thetaRad);
  const elbowInnerX = elbowX - rElbow * Math.cos(thetaRad);
  const armTorsoGapPx = Math.min(
    midArmInnerX - Math.max(latFlareX, chestOuterX),
    elbowInnerX - waistX,
  );
  const wristInnerX = wristX - rWrist * Math.cos(forearmAngleRad);
  const wristHipGapPx = wristInnerX - hipOuterX;

  return {
    deltoidOuterX,
    latFlareX,
    chestOuterX,
    waistX,
    hipOuterX,
    thighOuterR,
    thighInnerR,
    calfOuterR,
    calfInnerR,
    rDelt,
    rBicep,
    rTricep,
    rElbow,
    rForearm,
    rWrist,
    trapLiftY,
    neckHw,
    jawHw,
    armAdip: aArm,
    armTorsoGapPx,
    wristHipGapPx,
    innerThighGapPx,
    abductionDeg,
    carryingAngleDeg: spec.carryingAngleDeg,
    elbowPoint: [CANVAS_CX + elbowX, elbowY],
    wristPoint: [CANVAS_CX + wristX, wristY],
    effectiveMusc,
    adipose: {
      waist: aWaist,
      chest: aChest,
      hip: aHip,
      thigh: aThigh,
      arm: aArm,
    },
  };
}

export function computeSubsurfaceOpacities(
  morphVector: RegionalMorphVector,
  effectiveMusc: Record<AnatomicalRegionId, number>,
): SubsurfaceOpacityMap {
  const L = morphVector.leannessIndex;
  const presence = (m: number) => clamp(0.72 + 0.65 * m, 0.25, 1.4);

  return {
    clavicles: clamp(0.26 + 0.48 * L, 0, 0.84),
    pecUnderside: clamp((0.2 + 0.36 * L) * presence(effectiveMusc.pectoralsLower), 0, 0.84),
    upperPecShelf: clamp((0.12 + 0.32 * L) * presence(effectiveMusc.pectoralsUpper), 0, 0.82),
    deltoidSeam: clamp((0.16 + 0.38 * L) * presence(effectiveMusc.deltoidsLateral), 0, 0.84),
    lineaAlbaAbs: clamp(
      Math.max(0, (L - 0.22) / 0.78) * (0.48 + 0.34 * Math.max(-0.15, effectiveMusc.coreObliques)),
      0,
      0.8,
    ),
    serratusRibs: clamp(
      Math.max(0, (L - 0.42) / 0.58) * (0.38 + 0.32 * Math.max(-0.1, effectiveMusc.lats)),
      0,
      0.72,
    ),
    quadVMOSweep: clamp((0.14 + 0.38 * L) * presence(effectiveMusc.quadriceps), 0, 0.84),
    gluteFoldPost: clamp((0.24 + 0.28 * L) * presence(effectiveMusc.glutes), 0, 0.84),
    trapScapula: clamp(
      (0.18 + 0.34 * L) * presence(0.5 * effectiveMusc.neckTraps + 0.5 * effectiveMusc.lats),
      0,
      0.82,
    ),
  };
}

/**
 * Solves complete Pillar B geometry for a specific week & view, plus synchronized
 * Day-1 Ghost Silhouette sharing exact bony landmarks and arm pose (lockGhostArmPose).
 */
export function solveRigGeometry(
  input: PhysiqueInput,
  morphVector: RegionalMorphVector,
  baselineMorphVector: RegionalMorphVector,
  view: BodyView,
  lockGhostArmPose = true,
): AnatomicalRigParams {
  const skeleton = buildSkeletalFrame(input.sex, input.heightCm);
  const activeProfile = solveTissueProfile(input, morphVector, skeleton, view);
  const ghostProfile = solveTissueProfile(
    input,
    baselineMorphVector,
    skeleton,
    view,
    lockGhostArmPose ? activeProfile.abductionDeg : undefined,
  );

  const activePaths = buildBodyPaths(input.sex, view, skeleton, activeProfile);
  const ghostPaths = buildBodyPaths(input.sex, view, skeleton, ghostProfile);

  const subsurfaceOpacities = computeSubsurfaceOpacities(
    morphVector,
    activeProfile.effectiveMusc,
  );

  const activeRegionIntensities = {} as Record<AnatomicalRegionId, number>;
  for (const key of Object.keys(morphVector.regionalMorph) as AnatomicalRegionId[]) {
    const mr = morphVector.regionalMorph[key] ?? 0;
    activeRegionIntensities[key] =
      mr > 0.15 ? clamp(((mr - 0.15) / 0.85) * 0.22, 0.08, 0.22) : 0;
  }

  return {
    sex: input.sex,
    view,
    viewBox: '0 0 360 720',
    skeleton,
    armPose: {
      abductionDeg: activeProfile.abductionDeg,
      elbowPoint: activeProfile.elbowPoint,
      wristPoint: activeProfile.wristPoint,
      armTorsoGapPx: Math.round(activeProfile.armTorsoGapPx * 10) / 10,
      wristHipGapPx: Math.round(activeProfile.wristHipGapPx * 10) / 10,
    },
    paths: {
      bodySilhouetteD: activePaths.bodySilhouetteD,
      day1GhostSilhouetteD: ghostPaths.bodySilhouetteD,
      leftHandD: activePaths.leftHandD,
      rightHandD: activePaths.rightHandD,
      leftFootD: activePaths.leftFootD,
      rightFootD: activePaths.rightFootD,
      subsurfaceStrokes: activePaths.subsurfaceStrokes,
      regionHighlightMasks: activePaths.regionHighlightMasks,
    },
    subsurfaceOpacities,
    activeRegionIntensities,
    geometryAudit: {
      deltoidOuterX: Math.round(activeProfile.deltoidOuterX * 10) / 10,
      latFlareX: Math.round(activeProfile.latFlareX * 10) / 10,
      waistX: Math.round(activeProfile.waistX * 10) / 10,
      hipOuterX: Math.round(activeProfile.hipOuterX * 10) / 10,
      quadOuterR: Math.round(activeProfile.thighOuterR * 10) / 10,
      innerThighGapPx: Math.round(activeProfile.innerThighGapPx * 10) / 10,
    },
  };
}

export { CANVAS_H_PX };
