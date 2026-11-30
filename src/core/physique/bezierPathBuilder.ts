import type { SolvedSoftTissueProfile } from './skeletalRig';
import type {
  AnatomicalRegionId,
  BiologicalSex,
  BodyView,
  SkeletalFrame,
  SubsurfaceOpacityMap,
} from './types';

interface Pt {
  x: number;
  y: number;
}

interface CubicSeg {
  cp1: Pt;
  cp2: Pt;
  end: Pt;
}

function fmt(n: number): string {
  return n.toFixed(2);
}

/**
 * Generates strictly locked 1 M + 38 C + Z symmetric closed body contour
 * (19 right-side cubic Bezier segments + 19 left-side mirrored segments),
 * plus open-cuff articulated 5-digit hands, arched feet, 9 subsurface strokes,
 * and regional highlight masks.
 */
export function buildBodyPaths(
  sex: BiologicalSex,
  view: BodyView,
  sk: SkeletalFrame,
  soft: SolvedSoftTissueProfile,
): {
  bodySilhouetteD: string;
  leftHandD: string;
  rightHandD: string;
  leftFootD: string;
  rightFootD: string;
  subsurfaceStrokes: Record<keyof SubsurfaceOpacityMap, string>;
  regionHighlightMasks: Partial<Record<AnatomicalRegionId, string>>;
} {
  const isMale = sex === 'male';
  const cx = sk.cx;

  // Arm bone kinematics in right-half local dx coordinates (relative to cx)
  const theta = (soft.abductionDeg * Math.PI) / 180;
  const gamma = (soft.carryingAngleDeg * Math.PI) / 180;
  const phi = theta + gamma;

  const uH: Pt = { x: Math.sin(theta), y: Math.cos(theta) };
  const nH: Pt = { x: Math.cos(theta), y: -Math.sin(theta) };
  const uF: Pt = { x: Math.sin(phi), y: Math.cos(phi) };
  const nF: Pt = { x: Math.cos(phi), y: -Math.sin(phi) };

  const sh: Pt = { x: sk.xShoulderJoint, y: sk.yShoulderJoint };
  const el: Pt = {
    x: sh.x + sk.humerusLengthPx * uH.x,
    y: sh.y + sk.humerusLengthPx * uH.y,
  };
  const wr: Pt = {
    x: el.x + sk.forearmLengthPx * uF.x,
    y: el.y + sk.forearmLengthPx * uF.y,
  };

  // Helper placing local arm landmark (along axis fraction t, lateral offset +lat / -med along normal)
  const armPt = (
    origin: Pt,
    axis: Pt,
    normal: Pt,
    dist: number,
    normalOffset: number,
  ): Pt => ({
    x: origin.x + axis.x * dist + normal.x * normalOffset,
    y: origin.y + axis.y * dist + normal.y * normalOffset,
  });

  // Head & neck right-side points (local dx >= 0)
  const crown: Pt = { x: 0, y: sk.yCrown };
  const templeY = sk.yCrown + (sk.yChin - sk.yCrown) * 0.42;
  const jawY = sk.yCrown + (sk.yChin - sk.yCrown) * 0.78;
  const temple: Pt = { x: sk.hwHead, y: templeY };
  const jaw: Pt = { x: soft.jawHw, y: jawY };
  const neckTop: Pt = { x: soft.neckHw * 0.96, y: sk.yChin + 2 };
  const trapMidY = (sk.yNeckBase + sk.yClavicle) * 0.5 + soft.trapLiftY;
  const trapMid: Pt = { x: soft.neckHw + (sk.hwAcromion - soft.neckHw) * 0.42, y: trapMidY };
  const acromion: Pt = { x: sk.hwAcromion, y: sk.yClavicle + 2.5 };

  // Deltoid cap & upper arm lateral
  const deltPeakY = sk.yShoulderJoint + 11;
  const deltPeak: Pt = { x: soft.deltoidOuterX, y: deltPeakY };
  const tricepMid = armPt(sh, uH, nH, sk.humerusLengthPx * 0.55, soft.rTricep);
  const elbowOut = armPt(el, uH, nH, 0, soft.rElbow);
  const forearmBell = armPt(el, uF, nF, sk.forearmLengthPx * 0.32, soft.rForearm);
  const wristOut = armPt(wr, uF, nF, 0, soft.rWrist);
  const wristIn = armPt(wr, uF, nF, 0, -soft.rWrist);
  const forearmIn = armPt(el, uF, nF, sk.forearmLengthPx * 0.36, -(soft.rForearm * 0.84));
  const elbowIn = armPt(el, uH, nH, 0, -soft.rElbow);
  const bicepMid = armPt(sh, uH, nH, sk.humerusLengthPx * 0.55, -soft.rBicep);

  // Axilla junction where medial upper arm seamlessly folds into lat/pec wall
  const axilla: Pt = { x: soft.latFlareX * 0.94, y: sk.yAxilla + 2 };
  const latPeak: Pt = { x: soft.latFlareX, y: sk.yChest + 14 };
  const waist: Pt = { x: soft.waistX, y: sk.yWaist };
  const hipPeakY = sk.yTrochanter + 6;
  const hipPeak: Pt = { x: soft.hipOuterX, y: hipPeakY };

  // Lower limb points along Q-angle axis
  const femurLen = sk.yKnee - sk.yTrochanter;
  const tibiaLen = sk.yAnkle - sk.yKnee;
  const lerpAxis = (a: number, b: number, t: number) => a + (b - a) * t;

  const midThighX = lerpAxis(sk.xHipJoint, sk.xKneeJoint, 0.42);
  const midThighY = sk.yTrochanter + femurLen * 0.42;
  const vmoY = sk.yTrochanter + femurLen * 0.74;
  const vmoAxisX = lerpAxis(sk.xHipJoint, sk.xKneeJoint, 0.74);

  // Smooth lateral thigh contour tied cleanly below trochanter so hip-to-thigh curve stays C1-continuous
  const thighOutX = Math.max(midThighX + soft.thighOuterR, soft.hipOuterX * 0.9);
  const thighOut: Pt = { x: thighOutX, y: midThighY };
  const kneeOut: Pt = { x: sk.xKneeJoint + sk.hwKneeBone, y: sk.yKnee };
  const calfPeakY = sk.yKnee + tibiaLen * 0.32;
  const calfAxisX = lerpAxis(sk.xKneeJoint, sk.xAnkleJoint, 0.32);
  const calfOut: Pt = { x: calfAxisX + soft.calfOuterR, y: calfPeakY };
  const ankleOut: Pt = { x: sk.xAnkleJoint + sk.hwAnkleBone, y: sk.yAnkle };
  const ankleIn: Pt = { x: sk.xAnkleJoint - sk.hwAnkleBone, y: sk.yAnkle };
  const calfIn: Pt = { x: calfAxisX - soft.calfInnerR, y: calfPeakY + 4 };
  const kneeIn: Pt = { x: sk.xKneeJoint - sk.hwKneeBone, y: sk.yKnee };
  const thighIn: Pt = { x: vmoAxisX - soft.thighInnerR * 0.88, y: vmoY - 28 };
  const crotch: Pt = { x: 0, y: sk.yCrotch };

  // Build exact 19 right-side Cubic Bezier segments (M crown -> 19 C -> crotch)
  const rightSegs: CubicSeg[] = [
    // 1. Crown -> Temple
    {
      cp1: { x: sk.hwHead * 0.68, y: sk.yCrown },
      cp2: { x: sk.hwHead, y: templeY - 16 },
      end: temple,
    },
    // 2. Temple -> Jaw
    {
      cp1: { x: sk.hwHead, y: templeY + 14 },
      cp2: { x: soft.jawHw + 1.5, y: jawY - 10 },
      end: jaw,
    },
    // 3. Jaw -> Neck Top
    {
      cp1: { x: soft.jawHw * 0.86, y: sk.yChin + 1 },
      cp2: { x: neckTop.x + 1, y: sk.yChin },
      end: neckTop,
    },
    // 4. Neck Top -> Trap Crest
    {
      cp1: { x: soft.neckHw, y: sk.yNeckBase - 12 },
      cp2: { x: soft.neckHw + 5, y: trapMidY - 2 },
      end: trapMid,
    },
    // 5. Trap Crest -> Acromion
    {
      cp1: { x: trapMid.x + (sk.hwAcromion - trapMid.x) * 0.55, y: trapMidY + 3 },
      cp2: { x: sk.hwAcromion - 8, y: sk.yClavicle - 3 },
      end: acromion,
    },
    // 6. Acromion -> Deltoid Cap Peak
    {
      cp1: { x: soft.deltoidOuterX - 4, y: sk.yClavicle + 6 },
      cp2: { x: soft.deltoidOuterX + 1.5, y: deltPeakY - 6 },
      end: deltPeak,
    },
    // 7. Deltoid Cap -> Triceps -> Lateral Elbow
    {
      cp1: { x: tricepMid.x + 2.5, y: deltPeakY + 26 },
      cp2: { x: tricepMid.x + 1.5, y: tricepMid.y + 18 },
      end: elbowOut,
    },
    // 8. Lateral Elbow -> Forearm Brachioradialis Belly
    {
      cp1: { x: elbowOut.x + nF.x * 2.5, y: elbowOut.y + 10 },
      cp2: { x: forearmBell.x + 2.2, y: forearmBell.y - 10 },
      end: forearmBell,
    },
    // 9. Forearm Belly -> Lateral Wrist (S-inflection)
    {
      cp1: { x: forearmBell.x - 0.5, y: forearmBell.y + 16 },
      cp2: { x: wristOut.x + 1.2, y: wristOut.y - 16 },
      end: wristOut,
    },
    // 10. Wrist Bridge (covered cleanly by open-cuff hand fill)
    {
      cp1: { x: wristOut.x - 4, y: wristOut.y + 2 },
      cp2: { x: wristIn.x + 4, y: wristIn.y + 2 },
      end: wristIn,
    },
    // 11. Medial Wrist -> Medial Forearm -> Medial Elbow
    {
      cp1: { x: wristIn.x - 0.5, y: wristIn.y - 16 },
      cp2: { x: forearmIn.x - 1.5, y: forearmIn.y + 14 },
      end: elbowIn,
    },
    // 12. Medial Elbow -> Medial Biceps -> Axillary Fold
    {
      cp1: { x: bicepMid.x - 1.5, y: elbowIn.y - 24 },
      cp2: { x: bicepMid.x - 1, y: sk.yAxilla + 22 },
      end: axilla,
    },
    // 13. Axilla -> Lat / Chest Flare -> Waist (vertical C1 tangent at waist)
    {
      cp1: { x: latPeak.x + 1.5, y: sk.yChest + 6 },
      cp2: { x: soft.waistX, y: sk.yWaist - 28 },
      end: waist,
    },
    // 14. Waist -> Iliac -> Trochanter / Hip Outer (strict vertical C1 tangents at waist & hipPeak)
    {
      cp1: { x: soft.waistX, y: sk.yWaist + 28 },
      cp2: { x: soft.hipOuterX, y: hipPeakY - 30 },
      end: hipPeak,
    },
    // 15. Hip Outer -> Outer Thigh Sweep -> Lateral Knee (vertical C1 tangent at hipPeak for smooth contour)
    {
      cp1: { x: soft.hipOuterX, y: hipPeakY + 34 },
      cp2: { x: thighOut.x - 1.5, y: sk.yKnee - 48 },
      end: kneeOut,
    },
    // 16. Lateral Knee -> Gastrocnemius Calf -> Lateral Ankle
    {
      cp1: { x: calfOut.x + 2, y: calfPeakY - 24 },
      cp2: { x: calfOut.x - 2, y: calfPeakY + 38 },
      end: ankleOut,
    },
    // 17. Ankle Bridge (covered cleanly by open-cuff foot fill)
    {
      cp1: { x: ankleOut.x - 4, y: ankleOut.y + 2 },
      cp2: { x: ankleIn.x + 4, y: ankleIn.y + 2 },
      end: ankleIn,
    },
    // 18. Medial Ankle -> Medial Calf -> Medial Knee
    {
      cp1: { x: calfIn.x + 1, y: ankleIn.y - 44 },
      cp2: { x: calfIn.x - 2, y: calfPeakY - 16 },
      end: kneeIn,
    },
    // 19. Medial Knee -> VMO Teardrop -> Inner Thigh -> Crotch
    {
      cp1: { x: vmoAxisX - soft.thighInnerR * 0.85, y: vmoY + 12 },
      cp2: { x: thighIn.x - 4, y: sk.yCrotch + 24 },
      end: crotch,
    },
  ];

  // Reverse and mirror rightSegs across CX for exact bilateral C19..C38 parity
  const pointsChain: Pt[] = [crown, ...rightSegs.map((s) => s.end)];
  const leftSegs: CubicSeg[] = [];
  for (let i = rightSegs.length - 1; i >= 0; i--) {
    const seg = rightSegs[i];
    const prevRight = pointsChain[i];
    leftSegs.push({
      cp1: { x: -seg.cp2.x, y: seg.cp2.y },
      cp2: { x: -seg.cp1.x, y: seg.cp1.y },
      end: { x: -prevRight.x, y: prevRight.y },
    });
  }

  const allSegs = [...rightSegs, ...leftSegs];
  const bodySilhouetteD = [
    `M ${fmt(cx + crown.x)} ${fmt(crown.y)}`,
    ...allSegs.map(
      (s) =>
        `C ${fmt(cx + s.cp1.x)} ${fmt(s.cp1.y)} ${fmt(cx + s.cp2.x)} ${fmt(s.cp2.y)} ${fmt(cx + s.end.x)} ${fmt(s.end.y)}`,
    ),
    'Z',
  ].join(' ');

  // Articulated editorial 5-digit hand (open-cuff starting 0.8 px above wrist to mask internal wrist seam)
  const handLen = sk.yFingertipBase - sk.yWristBase;
  const buildHandPath = (side: -1 | 1): string => {
    const p = (dist: number, lat: number): string => {
      const gx = cx + side * (wr.x + uF.x * dist + nF.x * lat);
      const gy = wr.y + uF.y * dist + nF.y * lat;
      return `${fmt(gx)} ${fmt(gy)}`;
    };

    const wR = soft.rWrist;
    const palmW = wR * 1.18;
    const isPosterior = view === 'posterior';
    const thumbLat = isPosterior ? -(palmW * 0.92) : -(palmW * 1.18);

    // Trace from lateral wrist cuff -> pinky -> ring -> middle -> index -> thumb -> medial wrist cuff (no Z)
    return [
      `M ${p(-0.8, wR)}`,
      `C ${p(handLen * 0.14, palmW)} ${p(handLen * 0.34, palmW * 1.04)} ${p(handLen * 0.5, palmW * 0.94)}`,
      // Pinky finger
      `C ${p(handLen * 0.65, palmW * 0.92)} ${p(handLen * 0.78, palmW * 0.86)} ${p(handLen * 0.76, palmW * 0.74)}`,
      `C ${p(handLen * 0.7, palmW * 0.64)} ${p(handLen * 0.56, palmW * 0.6)} ${p(handLen * 0.54, palmW * 0.54)}`,
      // Ring finger
      `C ${p(handLen * 0.74, palmW * 0.56)} ${p(handLen * 0.94, palmW * 0.48)} ${p(handLen * 0.92, palmW * 0.34)}`,
      `C ${p(handLen * 0.84, palmW * 0.24)} ${p(handLen * 0.62, palmW * 0.22)} ${p(handLen * 0.58, palmW * 0.18)}`,
      // Middle finger (longest)
      `C ${p(handLen * 0.8, palmW * 0.18)} ${p(handLen * 1.02, palmW * 0.1)} ${p(handLen * 1.0, -palmW * 0.06)}`,
      `C ${p(handLen * 0.9, -palmW * 0.16)} ${p(handLen * 0.64, -palmW * 0.16)} ${p(handLen * 0.58, -palmW * 0.2)}`,
      // Index finger
      `C ${p(handLen * 0.78, -palmW * 0.22)} ${p(handLen * 0.92, -palmW * 0.32)} ${p(handLen * 0.9, -palmW * 0.46)}`,
      `C ${p(handLen * 0.78, -palmW * 0.54)} ${p(handLen * 0.54, -palmW * 0.52)} ${p(handLen * 0.42, -palmW * 0.58)}`,
      // Thumb
      `C ${p(handLen * 0.5, -palmW * 0.76)} ${p(handLen * 0.54, thumbLat)} ${p(handLen * 0.44, thumbLat)}`,
      `C ${p(handLen * 0.32, thumbLat * 0.84)} ${p(handLen * 0.2, -palmW * 0.88)} ${p(handLen * 0.08, -wR * 1.05)}`,
      `L ${p(-0.8, -wR)}`,
    ].join(' ');
  };

  // Naturally arched foot grounded at Y_SOLE = 696.0 (open-cuff starting 0.8 px above ankle)
  const buildFootPath = (side: -1 | 1): string => {
    const fPt = (dxLocal: number, y: number): string =>
      `${fmt(cx + side * (sk.xAnkleJoint + dxLocal))} ${fmt(y)}`;
    const aR = sk.hwAnkleBone;
    const soleY = sk.ySole;
    const archLift = view === 'posterior' ? 1.5 : 3.2;

    return [
      `M ${fPt(aR, sk.yAnkle - 0.8)}`,
      `C ${fPt(aR + 2.5, sk.yAnkle + 9)} ${fPt(aR + 7.5, soleY - 12)} ${fPt(aR + 7.0, soleY - 2)}`,
      // Plantar toe contour
      `C ${fPt(aR + 4.0, soleY + 1.5)} ${fPt(aR * 0.3, soleY + 1.5)} ${fPt(-aR * 0.2, soleY)}`,
      `C ${fPt(-aR * 0.7, soleY - archLift)} ${fPt(-aR - 2.0, soleY + 0.5)} ${fPt(-aR - 2.5, soleY - 3)}`,
      // Medial arch up to medial malleolus
      `C ${fPt(-aR - 2.5, sk.yAnkle + 11)} ${fPt(-aR - 0.5, sk.yAnkle + 4)} ${fPt(-aR, sk.yAnkle - 0.8)}`,
    ].join(' ');
  };

  const leftHandD = buildHandPath(-1);
  const rightHandD = buildHandPath(1);
  const leftFootD = buildFootPath(-1);
  const rightFootD = buildFootPath(1);

  // 9 Hairline Subsurface Anatomical Contour Strokes (clipped inside bodySilhouetteD)
  const chestW = soft.chestOuterX;
  const pecY = sk.yChest + (isMale ? 4 : 9);

  const subsurfaceStrokes: Record<keyof SubsurfaceOpacityMap, string> = {
    clavicles: [
      `M ${fmt(cx - 7)} ${fmt(sk.yClavicle + 2)} C ${fmt(cx - sk.hwAcromion * 0.34)} ${fmt(sk.yClavicle - 3)} ${fmt(cx - sk.hwAcromion * 0.64)} ${fmt(sk.yClavicle - 4)} ${fmt(cx - sk.hwAcromion * 0.86)} ${fmt(sk.yClavicle)}`,
      `M ${fmt(cx + 7)} ${fmt(sk.yClavicle + 2)} C ${fmt(cx + sk.hwAcromion * 0.34)} ${fmt(sk.yClavicle - 3)} ${fmt(cx + sk.hwAcromion * 0.64)} ${fmt(sk.yClavicle - 4)} ${fmt(cx + sk.hwAcromion * 0.86)} ${fmt(sk.yClavicle)}`,
    ].join(' '),

    upperPecShelf: [
      `M ${fmt(cx - 6)} ${fmt(sk.yClavicle + 18)} Q ${fmt(cx - chestW * 0.42)} ${fmt(sk.yAxilla - 6)} ${fmt(cx - chestW * 0.78)} ${fmt(sk.yAxilla + 2)}`,
      `M ${fmt(cx + 6)} ${fmt(sk.yClavicle + 18)} Q ${fmt(cx + chestW * 0.42)} ${fmt(sk.yAxilla - 6)} ${fmt(cx + chestW * 0.78)} ${fmt(sk.yAxilla + 2)}`,
    ].join(' '),

    pecUnderside: [
      `M ${fmt(cx - 4)} ${fmt(pecY + 8)} Q ${fmt(cx - chestW * 0.46)} ${fmt(pecY + (isMale ? 15 : 19))} ${fmt(cx - chestW * 0.82)} ${fmt(sk.yAxilla + 6)}`,
      `M ${fmt(cx + 4)} ${fmt(pecY + 8)} Q ${fmt(cx + chestW * 0.46)} ${fmt(pecY + (isMale ? 15 : 19))} ${fmt(cx + chestW * 0.82)} ${fmt(sk.yAxilla + 6)}`,
    ].join(' '),

    deltoidSeam: [
      `M ${fmt(cx - sk.hwAcromion * 0.84)} ${fmt(sk.yShoulderJoint + 10)} Q ${fmt(cx - soft.deltoidOuterX * 0.88)} ${fmt(sk.yShoulderJoint + 28)} ${fmt(cx - soft.latFlareX * 0.94 - 6)} ${fmt(sk.yAxilla + 4)}`,
      `M ${fmt(cx + sk.hwAcromion * 0.84)} ${fmt(sk.yShoulderJoint + 10)} Q ${fmt(cx + soft.deltoidOuterX * 0.88)} ${fmt(sk.yShoulderJoint + 28)} ${fmt(cx + soft.latFlareX * 0.94 + 6)} ${fmt(sk.yAxilla + 4)}`,
    ].join(' '),

    lineaAlbaAbs: [
      `M ${fmt(cx)} ${fmt(pecY + 14)} L ${fmt(cx)} ${fmt(sk.yWaist + 30)}`,
      `M ${fmt(cx - soft.waistX * 0.42)} ${fmt(sk.yChest + 28)} Q ${fmt(cx - soft.waistX * 0.36)} ${fmt(sk.yWaist)} ${fmt(cx - soft.waistX * 0.44)} ${fmt(sk.yIliac + 32)}`,
      `M ${fmt(cx + soft.waistX * 0.42)} ${fmt(sk.yChest + 28)} Q ${fmt(cx + soft.waistX * 0.36)} ${fmt(sk.yWaist)} ${fmt(cx + soft.waistX * 0.44)} ${fmt(sk.yIliac + 32)}`,
    ].join(' '),

    serratusRibs: [
      `M ${fmt(cx - chestW * 0.72)} ${fmt(sk.yChest + 20)} L ${fmt(cx - soft.waistX * 0.56)} ${fmt(sk.yChest + 32)}`,
      `M ${fmt(cx - chestW * 0.7)} ${fmt(sk.yChest + 38)} L ${fmt(cx - soft.waistX * 0.54)} ${fmt(sk.yChest + 48)}`,
      `M ${fmt(cx + chestW * 0.72)} ${fmt(sk.yChest + 20)} L ${fmt(cx + soft.waistX * 0.56)} ${fmt(sk.yChest + 32)}`,
      `M ${fmt(cx + chestW * 0.7)} ${fmt(sk.yChest + 38)} L ${fmt(cx + soft.waistX * 0.54)} ${fmt(sk.yChest + 48)}`,
    ].join(' '),

    quadVMOSweep: [
      `M ${fmt(cx - sk.xHipJoint - 4)} ${fmt(sk.yTrochanter + 24)} Q ${fmt(cx - midThighX - 12)} ${fmt(vmoY - 12)} ${fmt(cx - sk.xKneeJoint - 4)} ${fmt(sk.yKnee - 16)}`,
      `M ${fmt(cx + sk.xHipJoint + 4)} ${fmt(sk.yTrochanter + 24)} Q ${fmt(cx + midThighX + 12)} ${fmt(vmoY - 12)} ${fmt(cx + sk.xKneeJoint + 4)} ${fmt(sk.yKnee - 16)}`,
      `M ${fmt(cx - vmoAxisX + soft.thighInnerR * 0.58)} ${fmt(vmoY - 18)} Q ${fmt(cx - sk.xKneeJoint + 8)} ${fmt(vmoY + 14)} ${fmt(cx - sk.xKneeJoint + 5)} ${fmt(sk.yKnee - 14)}`,
      `M ${fmt(cx + vmoAxisX - soft.thighInnerR * 0.58)} ${fmt(vmoY - 18)} Q ${fmt(cx + sk.xKneeJoint - 8)} ${fmt(vmoY + 14)} ${fmt(cx + sk.xKneeJoint - 5)} ${fmt(sk.yKnee - 14)}`,
    ].join(' '),

    gluteFoldPost: [
      `M ${fmt(cx - 8)} ${fmt(sk.yCrotch - 2)} Q ${fmt(cx - soft.hipOuterX * 0.48)} ${fmt(sk.yCrotch + 4)} ${fmt(cx - soft.hipOuterX * 0.78)} ${fmt(sk.yTrochanter + 12)}`,
      `M ${fmt(cx + 8)} ${fmt(sk.yCrotch - 2)} Q ${fmt(cx + soft.hipOuterX * 0.48)} ${fmt(sk.yCrotch + 4)} ${fmt(cx + soft.hipOuterX * 0.78)} ${fmt(sk.yTrochanter + 12)}`,
      `M ${fmt(cx - calfAxisX)} ${fmt(calfPeakY + 18)} Q ${fmt(cx - sk.xAnkleJoint)} ${fmt(sk.yAnkle - 44)} ${fmt(cx - sk.xAnkleJoint)} ${fmt(sk.yAnkle - 12)}`,
      `M ${fmt(cx + calfAxisX)} ${fmt(calfPeakY + 18)} Q ${fmt(cx + sk.xAnkleJoint)} ${fmt(sk.yAnkle - 44)} ${fmt(cx + sk.xAnkleJoint)} ${fmt(sk.yAnkle - 12)}`,
    ].join(' '),

    trapScapula: [
      `M ${fmt(cx)} ${fmt(sk.yNeckBase + 6)} L ${fmt(cx)} ${fmt(sk.yIliac + 18)}`,
      `M ${fmt(cx - 12)} ${fmt(sk.yClavicle + 16)} Q ${fmt(cx - sk.hwAcromion * 0.46)} ${fmt(sk.yClavicle + 22)} ${fmt(cx - sk.hwAcromion * 0.76)} ${fmt(sk.yAxilla - 8)}`,
      `M ${fmt(cx + 12)} ${fmt(sk.yClavicle + 16)} Q ${fmt(cx + sk.hwAcromion * 0.46)} ${fmt(sk.yClavicle + 22)} ${fmt(cx + sk.hwAcromion * 0.76)} ${fmt(sk.yAxilla - 8)}`,
    ].join(' '),
  };

  // Symmetric bilateral regional highlight masks (clipped inside bodySilhouetteD)
  const ellipsePair = (dx: number, cy: number, rx: number, ry: number): string => {
    const circle = (x: number, y: number, a: number, b: number) =>
      `M ${fmt(x - a)} ${fmt(y)} A ${fmt(a)} ${fmt(b)} 0 1 0 ${fmt(x + a)} ${fmt(y)} A ${fmt(a)} ${fmt(b)} 0 1 0 ${fmt(x - a)} ${fmt(y)} Z`;
    if (dx === 0) return circle(cx, cy, rx, ry);
    return `${circle(cx - dx, cy, rx, ry)} ${circle(cx + dx, cy, rx, ry)}`;
  };

  const bicepCenterX = sh.x + 0.52 * sk.humerusLengthPx * uH.x;
  const bicepCenterY = sh.y + 0.52 * sk.humerusLengthPx * uH.y;
  const forearmCenterX = el.x + 0.36 * sk.forearmLengthPx * uF.x;
  const forearmCenterY = el.y + 0.36 * sk.forearmLengthPx * uF.y;

  const regionHighlightMasks: Partial<Record<AnatomicalRegionId, string>> = {
    neckTraps: ellipsePair(sk.hwNeckBone + 12, sk.yClavicle - 4, 20, 14),
    deltoidsLateral: ellipsePair(sk.hwAcromion + 4, sk.yShoulderJoint + 8, 16, 18),
    deltoidsPosterior: ellipsePair(sk.hwAcromion + 2, sk.yShoulderJoint + 10, 16, 18),
    pectoralsUpper: ellipsePair(chestW * 0.42, sk.yAxilla - 2, chestW * 0.38, 14),
    pectoralsLower: ellipsePair(chestW * 0.44, sk.yChest + 6, chestW * 0.4, 16),
    lats: ellipsePair(soft.latFlareX * 0.74, sk.yChest + 28, 22, 34),
    biceps: ellipsePair(bicepCenterX, bicepCenterY, soft.rBicep * 0.85, 28),
    triceps: ellipsePair(bicepCenterX + 4, bicepCenterY, soft.rTricep * 0.88, 30),
    forearms: ellipsePair(forearmCenterX, forearmCenterY, soft.rForearm * 0.88, 28),
    coreObliques: ellipsePair(0, (sk.yChest + sk.yIliac) * 0.54, soft.waistX * 0.62, 46),
    glutes: ellipsePair(soft.hipOuterX * 0.48, sk.yTrochanter - 6, 26, 26),
    quadriceps: ellipsePair(midThighX + 4, midThighY + 6, soft.thighOuterR * 0.72, 54),
    hamstrings: ellipsePair(midThighX + 2, midThighY + 12, soft.thighOuterR * 0.68, 52),
    calves: ellipsePair(calfAxisX, calfPeakY + 8, soft.calfOuterR * 0.82, 38),
  };

  return {
    bodySilhouetteD,
    leftHandD,
    rightHandD,
    leftFootD,
    rightFootD,
    subsurfaceStrokes,
    regionHighlightMasks,
  };
}
