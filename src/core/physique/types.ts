export type BiologicalSex = 'male' | 'female';
export type TrainingAge = 'novice' | 'intermediate' | 'advanced';
export type TrainingModality =
  | 'hypertrophy'
  | 'strength'
  | 'calisthenics'
  | 'hybrid'
  | 'endurance';
export type CardioMode = 'none' | 'running' | 'cycling' | 'other';
export type BodyView = 'anterior' | 'posterior';
export type SomatotypePreset =
  | 'Lean'
  | 'Average'
  | 'Athletic'
  | 'Broad / Higher BF'
  | 'Muscular';

export type AnatomicalRegionId =
  | 'neckTraps'
  | 'deltoidsLateral'
  | 'deltoidsPosterior'
  | 'pectoralsUpper'
  | 'pectoralsLower'
  | 'lats'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'coreObliques'
  | 'glutes'
  | 'quadriceps'
  | 'hamstrings'
  | 'calves';

export type AdiposeDepotId = 'waist' | 'chestBack' | 'hipsGlute' | 'thighs' | 'arms';

/** Mirrors yuhonas/free-exercise-db schema.json (allowing null incomplete fields) */
export interface FreeExerciseRecord {
  id: string;
  name: string;
  force: 'push' | 'pull' | 'static' | null;
  level: 'beginner' | 'intermediate' | 'expert';
  mechanic: 'compound' | 'isolation' | null;
  equipment: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  rawPrimaryMuscles?: string[];
  rawSecondaryMuscles?: string[];
  instructions: string[];
  category:
    | 'strength'
    | 'stretching'
    | 'plyometrics'
    | 'cardio'
    | 'powerlifting'
    | 'olympic weightlifting'
    | 'strongman';
  images: string[];
}

export interface LoggedWeeklyExercise {
  exercise: FreeExerciseRecord;
  workingSetsPerWeek: number;
  averageRpe?: number;
  cardioMinutesPerWeek?: number;
}

/** Aggregated weekly fractional set volume & quality weights from free-exercise-db */
export interface ExerciseStimulusMap {
  weeklyFractionalSets: Record<AnatomicalRegionId, number>;
  regionalQualityBias?: Partial<Record<AnatomicalRegionId, number>>;
  totalResistanceSets: number;
  cardioMinutesPerWeek: number;
  cardioMode: CardioMode;
  /** Top contributing exercise names per anatomical region for UI transparency */
  regionExerciseDrivers?: Partial<Record<AnatomicalRegionId, string[]>>;
}

/** Pillar A Input Contract */
export interface PhysiqueInput {
  sex: BiologicalSex;
  heightCm: number;
  weightKg: number;
  ageYears: number;
  startingBfPct: number;
  somatotype: SomatotypePreset;
  baseMuscularity: number;
  trainingAge: TrainingAge;
  modality: TrainingModality;
  dailyCalorieDeltaKcal: number;
  proteinGramsPerKg: number;
  adherenceRatio: number;
  averageRpe: number;
  loadProgressionFactor: number;
  cardioMinutesPerWeek: number;
  cardioMode: CardioMode;
  stimulusMap: ExerciseStimulusMap;
}

/** Pillar A Output Contract for a specific target week (0..24) */
export interface RegionalMorphVector {
  week: number;
  projectedWeightKg: number;
  projectedFfmKg: number;
  projectedFmKg: number;
  projectedBfPct: number;
  deltaFfmKg: number;
  deltaFmKg: number;
  leannessIndex: number;
  postureTone: number;
  /** Normalized silhouette morph scores [-0.50, +1.00] (+22% CSA => +1.00) */
  regionalMorph: Record<AnatomicalRegionId, number>;
  /** Explicit muscle CSA % delta for telemetry cards and unit tests */
  regionalCsaPct: Record<AnatomicalRegionId, number>;
  /** Sex-specific adipose shift deltas */
  adiposeDelta: Record<AdiposeDepotId, number>;
}

/** Immutable ANSUR-II bony landmarks in canonical 360x720 viewBox */
export interface SkeletalFrame {
  cx: number;
  yCrown: number;
  yChin: number;
  yNeckBase: number;
  yClavicle: number;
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
  ySole: number;
  hwHead: number;
  hwNeckBone: number;
  hwAcromion: number;
  hwRibcage: number;
  hwPelvisBone: number;
  xShoulderJoint: number;
  yShoulderJoint: number;
  hwElbowBone: number;
  hwWristBone: number;
  xHipJoint: number;
  xKneeJoint: number;
  xAnkleJoint: number;
  hwKneeBone: number;
  hwAnkleBone: number;
  baseAbductionDeg: number;
  humerusLengthPx: number;
  forearmLengthPx: number;
}

export interface SubsurfaceOpacityMap {
  clavicles: number;
  pecUnderside: number;
  upperPecShelf: number;
  deltoidSeam: number;
  lineaAlbaAbs: number;
  serratusRibs: number;
  quadVMOSweep: number;
  gluteFoldPost: number;
  trapScapula: number;
}

/** Pillar B Complete Render Contract fed directly into <PhysiqueRigSvg /> */
export interface AnatomicalRigParams {
  sex: BiologicalSex;
  view: BodyView;
  viewBox: '0 0 360 720';
  skeleton: SkeletalFrame;
  armPose: {
    abductionDeg: number;
    elbowPoint: [number, number];
    wristPoint: [number, number];
    armTorsoGapPx: number;
    wristHipGapPx: number;
  };
  paths: {
    bodySilhouetteD: string;
    day1GhostSilhouetteD: string;
    leftHandD: string;
    rightHandD: string;
    leftFootD: string;
    rightFootD: string;
    subsurfaceStrokes: Record<keyof SubsurfaceOpacityMap, string>;
    regionHighlightMasks: Partial<Record<AnatomicalRegionId, string>>;
  };
  subsurfaceOpacities: SubsurfaceOpacityMap;
  activeRegionIntensities: Record<AnatomicalRegionId, number>;
  geometryAudit: {
    deltoidOuterX: number;
    latFlareX: number;
    waistX: number;
    hipOuterX: number;
    quadOuterR: number;
    innerThighGapPx: number;
  };
}

export interface RegionalBreakdownItem {
  regionId: AnatomicalRegionId;
  label: string;
  csaPct: number;
  morphScore: number;
  weeklyFractionalSets: number;
  drivers: string[];
}
