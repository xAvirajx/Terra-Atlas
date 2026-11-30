import type {
  AdiposeDepotId,
  AnatomicalRegionId,
  BiologicalSex,
  SomatotypePreset,
  TrainingAge,
  TrainingModality,
} from './types';

export type RegionZone = 'upper' | 'core' | 'lower';

export interface RegionConfig {
  id: AnatomicalRegionId;
  label: string;
  zone: RegionZone;
  mv: number;
  mev: number;
  mav: number;
  mrv: number;
  maxCsa: number;
  femaleAbsScale: number;
  massWeight: number;
}

export const ALL_REGION_IDS: readonly AnatomicalRegionId[] = [
  'neckTraps',
  'deltoidsLateral',
  'deltoidsPosterior',
  'pectoralsUpper',
  'pectoralsLower',
  'lats',
  'biceps',
  'triceps',
  'forearms',
  'coreObliques',
  'glutes',
  'quadriceps',
  'hamstrings',
  'calves',
] as const;

export const REGION_PARAMS: Record<AnatomicalRegionId, RegionConfig> = {
  neckTraps: {
    id: 'neckTraps',
    label: 'Upper Traps & Neck',
    zone: 'upper',
    mv: 2,
    mev: 4,
    mav: 14,
    mrv: 24,
    maxCsa: 0.135,
    femaleAbsScale: 0.72,
    massWeight: 0.05,
  },
  deltoidsLateral: {
    id: 'deltoidsLateral',
    label: 'Deltoid Cap',
    zone: 'upper',
    mv: 4,
    mev: 6,
    mav: 16,
    mrv: 24,
    maxCsa: 0.165,
    femaleAbsScale: 0.78,
    massWeight: 0.04,
  },
  deltoidsPosterior: {
    id: 'deltoidsPosterior',
    label: 'Rear Deltoids',
    zone: 'upper',
    mv: 2,
    mev: 4,
    mav: 14,
    mrv: 20,
    maxCsa: 0.15,
    femaleAbsScale: 0.78,
    massWeight: 0.02,
  },
  pectoralsUpper: {
    id: 'pectoralsUpper',
    label: 'Upper Pectorals',
    zone: 'upper',
    mv: 4,
    mev: 6,
    mav: 14,
    mrv: 20,
    maxCsa: 0.16,
    femaleAbsScale: 0.72,
    massWeight: 0.04,
  },
  pectoralsLower: {
    id: 'pectoralsLower',
    label: 'Lower Pectorals',
    zone: 'upper',
    mv: 4,
    mev: 6,
    mav: 14,
    mrv: 20,
    maxCsa: 0.155,
    femaleAbsScale: 0.72,
    massWeight: 0.05,
  },
  lats: {
    id: 'lats',
    label: 'Lat V-Taper',
    zone: 'upper',
    mv: 5,
    mev: 8,
    mav: 16,
    mrv: 24,
    maxCsa: 0.16,
    femaleAbsScale: 0.8,
    massWeight: 0.12,
  },
  biceps: {
    id: 'biceps',
    label: 'Biceps Peak',
    zone: 'upper',
    mv: 4,
    mev: 6,
    mav: 14,
    mrv: 22,
    maxCsa: 0.17,
    femaleAbsScale: 0.76,
    massWeight: 0.035,
  },
  triceps: {
    id: 'triceps',
    label: 'Triceps Sweep',
    zone: 'upper',
    mv: 4,
    mev: 6,
    mav: 14,
    mrv: 20,
    maxCsa: 0.16,
    femaleAbsScale: 0.78,
    massWeight: 0.045,
  },
  forearms: {
    id: 'forearms',
    label: 'Forearm Brachioradialis',
    zone: 'upper',
    mv: 2,
    mev: 4,
    mav: 12,
    mrv: 20,
    maxCsa: 0.105,
    femaleAbsScale: 0.75,
    massWeight: 0.03,
  },
  coreObliques: {
    id: 'coreObliques',
    label: 'Core & Obliques',
    zone: 'core',
    mv: 2,
    mev: 4,
    mav: 14,
    mrv: 22,
    maxCsa: 0.11,
    femaleAbsScale: 0.85,
    massWeight: 0.08,
  },
  glutes: {
    id: 'glutes',
    label: 'Glutes & Hip Line',
    zone: 'lower',
    mv: 4,
    mev: 6,
    mav: 14,
    mrv: 20,
    maxCsa: 0.175,
    femaleAbsScale: 1.0,
    massWeight: 0.15,
  },
  quadriceps: {
    id: 'quadriceps',
    label: 'Quad Sweep & VMO',
    zone: 'lower',
    mv: 5,
    mev: 8,
    mav: 16,
    mrv: 22,
    maxCsa: 0.155,
    femaleAbsScale: 0.96,
    massWeight: 0.18,
  },
  hamstrings: {
    id: 'hamstrings',
    label: 'Hamstrings',
    zone: 'lower',
    mv: 4,
    mev: 6,
    mav: 14,
    mrv: 20,
    maxCsa: 0.145,
    femaleAbsScale: 0.96,
    massWeight: 0.1,
  },
  calves: {
    id: 'calves',
    label: 'Calves',
    zone: 'lower',
    mv: 4,
    mev: 6,
    mav: 14,
    mrv: 20,
    maxCsa: 0.12,
    femaleAbsScale: 0.92,
    massWeight: 0.06,
  },
};

export interface TrainingAgeConfig {
  rate: number;
  landmarkShift: number;
  recompBonus: number;
  ffmCap24Kg: Record<BiologicalSex, number>;
}

export const TRAINING_AGE_CFG: Record<TrainingAge, TrainingAgeConfig> = {
  novice: {
    rate: 1.0,
    landmarkShift: 0.75,
    recompBonus: 1.0,
    ffmCap24Kg: { male: 4.2, female: 2.6 },
  },
  intermediate: {
    rate: 0.62,
    landmarkShift: 1.0,
    recompBonus: 0.72,
    ffmCap24Kg: { male: 2.3, female: 1.5 },
  },
  advanced: {
    rate: 0.32,
    landmarkShift: 1.2,
    recompBonus: 0.25,
    ffmCap24Kg: { male: 1.0, female: 0.65 },
  },
};

export interface ModalityConfig {
  hyperEff: number;
  lowerCap: number;
  postureTone: number;
}

export const MODALITY_CFG: Record<TrainingModality, ModalityConfig> = {
  hypertrophy: { hyperEff: 1.0, lowerCap: 1.0, postureTone: 1.0 },
  strength: { hyperEff: 0.86, lowerCap: 1.0, postureTone: 1.08 },
  calisthenics: { hyperEff: 0.94, lowerCap: 0.9, postureTone: 1.12 },
  hybrid: { hyperEff: 0.96, lowerCap: 0.97, postureTone: 1.1 },
  endurance: { hyperEff: 0.15, lowerCap: 0.85, postureTone: 0.8 },
};

export interface OnboardingPresetConfig {
  preset: SomatotypePreset;
  startingBfPct: number;
  baseMuscularity: number;
  referenceBmi: number;
}

export const ONBOARDING_PRESETS: Record<BiologicalSex, Record<SomatotypePreset, OnboardingPresetConfig>> = {
  male: {
    Lean: { preset: 'Lean', startingBfPct: 11.5, baseMuscularity: -0.15, referenceBmi: 20.5 },
    Average: { preset: 'Average', startingBfPct: 18.0, baseMuscularity: 0.0, referenceBmi: 23.0 },
    Athletic: { preset: 'Athletic', startingBfPct: 13.5, baseMuscularity: 0.35, referenceBmi: 23.5 },
    'Broad / Higher BF': {
      preset: 'Broad / Higher BF',
      startingBfPct: 27.5,
      baseMuscularity: 0.15,
      referenceBmi: 28.5,
    },
    Muscular: { preset: 'Muscular', startingBfPct: 13.0, baseMuscularity: 0.72, referenceBmi: 26.0 },
  },
  female: {
    Lean: { preset: 'Lean', startingBfPct: 19.0, baseMuscularity: -0.12, referenceBmi: 19.0 },
    Average: { preset: 'Average', startingBfPct: 27.0, baseMuscularity: 0.0, referenceBmi: 21.5 },
    Athletic: { preset: 'Athletic', startingBfPct: 21.5, baseMuscularity: 0.35, referenceBmi: 22.0 },
    'Broad / Higher BF': {
      preset: 'Broad / Higher BF',
      startingBfPct: 35.5,
      baseMuscularity: 0.12,
      referenceBmi: 27.0,
    },
    Muscular: { preset: 'Muscular', startingBfPct: 20.5, baseMuscularity: 0.7, referenceBmi: 24.5 },
  },
};

export interface AnsurSexSpec {
  referenceHeightCm: number;
  refChinY: number;
  yNeckBase: number;
  yClavicle: number;
  yShoulderJoint: number;
  yAxilla: number;
  yChest: number;
  yIliac: number;
  yWaist: number;
  yTrochanter: number;
  yCrotch: number;
  yElbowBase: number;
  yWristBase: number;
  yFingertipBase: number;
  yKnee: number;
  yAnkle: number;
  hwHead: number;
  hwNeckBone: number;
  hwAcromion: number;
  hwRibcage: number;
  hwPelvisBone: number;
  hwElbowBone: number;
  hwWristBone: number;
  hwKneeBone: number;
  hwAnkleBone: number;
  xHipJoint: number;
  xKneeJoint: number;
  xAnkleJoint: number;
  baseAbductionDeg: number;
  carryingAngleDeg: number;
  humerusLengthPx: number;
  forearmLengthPx: number;
}

export const CANVAS_CX = 180.0;
export const CANVAS_Y_CROWN = 24.0;
export const CANVAS_Y_SOLE = 696.0;
export const CANVAS_H_PX = 672.0;

/**
 * ANSUR II 50th-percentile vertical & skeletal breadth constants (viewBox="0 0 360 720")
 * paired with Winter (2009) ankle/chin proportions.
 */
export const ANSUR_SPECS: Record<BiologicalSex, AnsurSexSpec> = {
  male: {
    referenceHeightCm: 175.5,
    refChinY: 111.4,
    yNeckBase: 135.7,
    yClavicle: 145.0,
    yShoulderJoint: 155.7,
    yAxilla: 187.5,
    yChest: 202.4,
    yIliac: 289.7,
    yWaist: 292.0,
    yTrochanter: 351.8,
    yCrotch: 372.4,
    yElbowBase: 281.3,
    yWristBase: 371.7,
    yFingertipBase: 442.2,
    yKnee: 508.0,
    yAnkle: 669.8,
    hwHead: 29.5,
    hwNeckBone: 22.2,
    hwAcromion: 79.6,
    hwRibcage: 55.3,
    hwPelvisBone: 59.4,
    hwElbowBone: 14.6,
    hwWristBone: 11.1,
    hwKneeBone: 19.5,
    hwAnkleBone: 14.4,
    xHipJoint: 36.4,
    xKneeJoint: 35.4,
    xAnkleJoint: 34.5,
    baseAbductionDeg: 10.5,
    carryingAngleDeg: 2.0,
    humerusLengthPx: 125.6,
    forearmLengthPx: 90.4,
  },
  female: {
    referenceHeightCm: 162.6,
    refChinY: 112.7,
    yNeckBase: 137.9,
    yClavicle: 145.5,
    yShoulderJoint: 156.3,
    yAxilla: 185.2,
    yChest: 212.9,
    yIliac: 285.6,
    yWaist: 292.2,
    yTrochanter: 347.2,
    yCrotch: 373.6,
    yElbowBase: 281.9,
    yWristBase: 367.9,
    yFingertipBase: 436.4,
    yKnee: 503.8,
    yAnkle: 669.8,
    hwHead: 30.4,
    hwNeckBone: 20.3,
    hwAcromion: 75.2,
    hwRibcage: 51.7,
    hwPelvisBone: 67.8,
    hwElbowBone: 13.4,
    hwWristBone: 10.5,
    hwKneeBone: 19.0,
    hwAnkleBone: 13.8,
    xHipJoint: 40.9,
    xKneeJoint: 34.7,
    xAnkleJoint: 33.5,
    baseAbductionDeg: 12.0,
    carryingAngleDeg: 4.0,
    humerusLengthPx: 125.6,
    forearmLengthPx: 86.0,
  },
};

export const ADIPOSE_BASELINE_WEIGHTS: Record<BiologicalSex, Record<AdiposeDepotId, number>> = {
  male: { waist: 1.35, chestBack: 0.85, hipsGlute: 0.72, thighs: 0.65, arms: 0.55 },
  female: { waist: 0.95, chestBack: 0.7, hipsGlute: 1.18, thighs: 1.05, arms: 0.7 },
};

export const FEMALE_ADIPOSE_DELTA_WEIGHTS: Record<AdiposeDepotId, number> = {
  waist: 0.98,
  chestBack: 0.75,
  hipsGlute: 1.22,
  thighs: 1.18,
  arms: 0.78,
};
