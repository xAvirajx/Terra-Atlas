export type SexModel = 'male' | 'female';
export type BodyView = 'anterior' | 'posterior';

export type MuscleId =
  | 'trapezius'
  | 'upper-back'
  | 'lats'
  | 'middle-back'
  | 'lower-back'
  | 'chest'
  | 'biceps'
  | 'triceps'
  | 'forearm'
  | 'back-deltoids'
  | 'front-deltoids'
  | 'abs'
  | 'obliques'
  | 'adductor'
  | 'abductors'
  | 'quadriceps'
  | 'hamstring'
  | 'gluteal'
  | 'calves'
  | 'neck'
  | 'knees'
  | 'head'
  | 'ankles'
  | 'hands'
  | 'feet';

export type InteractiveMuscleId =
  | 'trapezius'
  | 'lats'
  | 'middle-back'
  | 'lower-back'
  | 'chest'
  | 'biceps'
  | 'triceps'
  | 'forearm'
  | 'back-deltoids'
  | 'front-deltoids'
  | 'abs'
  | 'obliques'
  | 'adductor'
  | 'abductors'
  | 'quadriceps'
  | 'hamstring'
  | 'gluteal'
  | 'calves'
  | 'neck';

export type TrainingModality =
  | 'commercial_gym'
  | 'home_dumbbells'
  | 'calisthenics'
  | 'cardio'
  | 'hybrid';

export type EquipmentItem =
  | 'barbell'
  | 'dumbbell'
  | 'kettlebells'
  | 'cable'
  | 'machine'
  | 'e-z curl bar'
  | 'bands'
  | 'bench'
  | 'pull_up_bar'
  | 'dip_bars'
  | 'exercise ball'
  | 'foam roll'
  | 'medicine ball'
  | 'bodyweight'
  | 'cardio_machine';

export type PhysiqueBaseline =
  | 'lean_slender'
  | 'average_untrained'
  | 'athletic_active'
  | 'broad_higher_bf'
  | 'muscular';

export type PhysiqueTrainingAge = 'novice' | 'intermediate' | 'advanced';

export type PhysiqueGoal =
  | 'fat_loss'
  | 'recomposition'
  | 'lean_hypertrophy'
  | 'strength_power'
  | 'endurance';

export type CuisineStyle = 'indian_south_asian' | 'mediterranean' | 'western';
export type DietaryPattern = 'omnivore' | 'vegetarian' | 'eggetarian' | 'vegan' | 'pescatarian';

export interface UserProfile {
  name: string;
  age: number;
  sex: SexModel;
  heightCm: number; // Canonical SI (L-004)
  weightKg: number; // Canonical SI (L-004)
  bodyFatPercent?: number;
  bodyFatMeasured?: boolean; // true = DEXA/skinfold measured, enables Katch-McArdle
  activityMultiplier: number; // 1.2 to 1.9
  baselinePhysique: PhysiqueBaseline;
  trainingAge?: PhysiqueTrainingAge;
  goal: PhysiqueGoal;
  modality: TrainingModality;
  equipment: EquipmentItem[];
  daysPerWeek: number; // 2 to 6
  cuisineStyle: CuisineStyle;
  dietaryPattern: DietaryPattern;
  mealsPerDay: number; // 3 to 5
  allergies: string[];
  unitPreference: 'metric' | 'imperial';
  createdAtIso: string;
}

export interface ExerciseRecord {
  id: string;
  name: string;
  force: string | null;
  level: string;
  mechanic: string | null;
  equipment: string; // normalized ('bodyweight' when null or 'body only')
  primaryMuscles: InteractiveMuscleId[];
  secondaryMuscles: InteractiveMuscleId[];
  rawPrimaryMuscles: string[];
  rawSecondaryMuscles: string[];
  instructions: string[];
  category: string;
  images: string[];
}

export interface LoggedSet {
  reps: number;
  weightKg: number; // 0 for pure bodyweight
  rpe?: number;
}

export interface LoggedExerciseEntry {
  exerciseId: string;
  exerciseName: string;
  primaryMuscles: InteractiveMuscleId[];
  secondaryMuscles: InteractiveMuscleId[];
  sets: LoggedSet[];
}

export interface CardioEntry {
  modality: string;
  durationMinutes: number;
  effortRpe: number;
}

export interface DailyLogEntry {
  id: string;
  dateIso: string; // YYYY-MM-DD
  weightKg?: number;
  exercises: LoggedExerciseEntry[];
  cardio?: CardioEntry;
  dietAdherencePct: number; // 0 to 100
  hydrationMet: boolean;
  hunger: number; // 1 to 5
  energy: number; // 1 to 5
  soreness: number; // 1 to 5
  sleepHours: number;
}

export type RecoveryState = 'neutral' | 'fresh' | 'trained_today' | 'recovering';

export interface MuscleStimulusSummary {
  muscleId: InteractiveMuscleId;
  weeklySets: number;
  hoursSinceLastTrained: number | null;
  state: RecoveryState;
}
