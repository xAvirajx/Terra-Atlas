/**
 * Phase 1 Interface Contracts for Track B:
 * Biomechanical Physique Morph Engine & Joint-Anchored SVG Rig
 */

export type BiologicalSex = 'male' | 'female';
export type TrainingAge = 'novice' | 'intermediate' | 'advanced';
export type EngineTrainingModality =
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

export interface ExerciseStimulusMap {
  weeklyFractionalSets: Record<AnatomicalRegionId, number>;
  regionalQualityBias?: Partial<Record<AnatomicalRegionId, number>>;
  totalResistanceSets: number;
  cardioMinutesPerWeek: number;
  cardioMode: CardioMode;
  regionExerciseDrivers?: Partial<Record<AnatomicalRegionId, string[]>>;
}

export interface PhysiqueInput {
  sex: BiologicalSex;
  heightCm: number;
  weightKg: number;
  ageYears: number;
  startingBfPct: number;
  somatotype: SomatotypePreset;
  baseMuscularity: number;
  trainingAge: TrainingAge;
  modality: EngineTrainingModality;
  dailyCalorieDeltaKcal: number;
  proteinGramsPerKg: number;
  adherenceRatio: number;
  averageRpe: number;
  loadProgressionFactor: number;
  cardioMinutesPerWeek: number;
  cardioMode: CardioMode;
  stimulusMap: ExerciseStimulusMap;
}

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
  regionalMorph: Record<AnatomicalRegionId, number>;
  regionalCsaPct: Record<AnatomicalRegionId, number>;
  adiposeDelta: Record<AdiposeDepotId, number>;
}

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
}
