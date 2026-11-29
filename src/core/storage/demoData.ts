import type { DailyLogEntry, UserProfile } from '../types/domain';

function daysAgoIso(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export const DEMO_PROFILE: UserProfile = {
  name: 'Aarav (Demo)',
  age: 27,
  sex: 'male',
  heightCm: 177,
  weightKg: 75.4,
  bodyFatPercent: 17,
  bodyFatMeasured: false,
  activityMultiplier: 1.55,
  baselinePhysique: 'athletic_active',
  goal: 'recomposition',
  modality: 'commercial_gym',
  equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'bodyweight'],
  daysPerWeek: 4,
  cuisineStyle: 'indian_south_asian',
  dietaryPattern: 'omnivore',
  mealsPerDay: 4,
  allergies: [],
  unitPreference: 'metric',
  createdAtIso: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
};

/**
 * Generates a realistic 10-day sample athlete dataset relative to today's date
 * so Recovery Heatmap, Consistency Grid, Weekly Physiology Digest, PR cues,
 * and Physique Morph respond authentically out of the box.
 */
export function buildDemoLogs(): DailyLogEntry[] {
  return [
    {
      id: `log-${daysAgoIso(0)}`,
      dateIso: daysAgoIso(0),
      weightKg: 75.4,
      dietAdherencePct: 92,
      hydrationMet: true,
      hunger: 2,
      energy: 4,
      soreness: 2,
      sleepHours: 7.5,
      exercises: [
        {
          exerciseId: 'Barbell_Bench_Press_-_Medium_Grip',
          exerciseName: 'Barbell Bench Press - Medium Grip',
          primaryMuscles: ['chest'],
          secondaryMuscles: ['front-deltoids', 'triceps'],
          sets: [
            { reps: 8, weightKg: 75, rpe: 8 },
            { reps: 8, weightKg: 75, rpe: 8.5 },
            { reps: 7, weightKg: 75, rpe: 9 },
          ],
        },
        {
          exerciseId: 'Dumbbell_Shoulder_Press',
          exerciseName: 'Dumbbell Shoulder Press',
          primaryMuscles: ['front-deltoids'],
          secondaryMuscles: ['triceps', 'trapezius'],
          sets: [
            { reps: 10, weightKg: 20, rpe: 8 },
            { reps: 10, weightKg: 20, rpe: 8.5 },
            { reps: 9, weightKg: 20, rpe: 9 },
          ],
        },
        {
          exerciseId: 'Triceps_Pushdown',
          exerciseName: 'Triceps Pushdown',
          primaryMuscles: ['triceps'],
          secondaryMuscles: [],
          sets: [
            { reps: 12, weightKg: 27.5, rpe: 8 },
            { reps: 12, weightKg: 27.5, rpe: 8.5 },
          ],
        },
      ],
    },
    {
      id: `log-${daysAgoIso(1)}`,
      dateIso: daysAgoIso(1),
      weightKg: 75.7,
      dietAdherencePct: 88,
      hydrationMet: true,
      hunger: 3,
      energy: 4,
      soreness: 3,
      sleepHours: 7.0,
      exercises: [
        {
          exerciseId: 'Barbell_Squat',
          exerciseName: 'Barbell Squat',
          primaryMuscles: ['quadriceps'],
          secondaryMuscles: ['gluteal', 'hamstring', 'lower-back'],
          sets: [
            { reps: 6, weightKg: 95, rpe: 8 },
            { reps: 6, weightKg: 95, rpe: 8.5 },
            { reps: 6, weightKg: 95, rpe: 8.5 },
          ],
        },
        {
          exerciseId: 'Romanian_Deadlift',
          exerciseName: 'Romanian Deadlift',
          primaryMuscles: ['hamstring'],
          secondaryMuscles: ['gluteal', 'lower-back'],
          sets: [
            { reps: 8, weightKg: 85, rpe: 8 },
            { reps: 8, weightKg: 85, rpe: 8.5 },
            { reps: 8, weightKg: 85, rpe: 8.5 },
          ],
        },
        {
          exerciseId: 'Standing_Calf_Raises',
          exerciseName: 'Standing Calf Raises',
          primaryMuscles: ['calves'],
          secondaryMuscles: [],
          sets: [
            { reps: 14, weightKg: 60, rpe: 8 },
            { reps: 14, weightKg: 60, rpe: 8.5 },
            { reps: 13, weightKg: 60, rpe: 9 },
          ],
        },
      ],
    },
    {
      id: `log-${daysAgoIso(2)}`,
      dateIso: daysAgoIso(2),
      weightKg: 75.6,
      dietAdherencePct: 90,
      hydrationMet: true,
      hunger: 3,
      energy: 5,
      soreness: 2,
      sleepHours: 8.0,
      cardio: { modality: 'Zone-2 Stationary Cycle', durationMinutes: 30, effortRpe: 6 },
      exercises: [],
    },
    {
      id: `log-${daysAgoIso(3)}`,
      dateIso: daysAgoIso(3),
      weightKg: 75.9,
      dietAdherencePct: 85,
      hydrationMet: true,
      hunger: 3,
      energy: 4,
      soreness: 2,
      sleepHours: 7.5,
      exercises: [
        {
          exerciseId: 'Wide-Grip_Lat_Pulldown',
          exerciseName: 'Wide-Grip Lat Pulldown',
          primaryMuscles: ['lats'],
          secondaryMuscles: ['biceps', 'middle-back'],
          sets: [
            { reps: 10, weightKg: 57.5, rpe: 8 },
            { reps: 10, weightKg: 57.5, rpe: 8.5 },
            { reps: 9, weightKg: 57.5, rpe: 9 },
          ],
        },
        {
          exerciseId: 'Bent_Over_Barbell_Row',
          exerciseName: 'Bent Over Barbell Row',
          primaryMuscles: ['middle-back'],
          secondaryMuscles: ['lats', 'biceps', 'lower-back'],
          sets: [
            { reps: 8, weightKg: 65, rpe: 8 },
            { reps: 8, weightKg: 65, rpe: 8.5 },
            { reps: 8, weightKg: 65, rpe: 8.5 },
          ],
        },
        {
          exerciseId: 'Dumbbell_Bicep_Curl',
          exerciseName: 'Dumbbell Bicep Curl',
          primaryMuscles: ['biceps'],
          secondaryMuscles: ['forearm'],
          sets: [
            { reps: 12, weightKg: 14, rpe: 8 },
            { reps: 11, weightKg: 14, rpe: 9 },
          ],
        },
      ],
    },
    {
      id: `log-${daysAgoIso(5)}`,
      dateIso: daysAgoIso(5),
      weightKg: 76.1,
      dietAdherencePct: 82,
      hydrationMet: false,
      hunger: 3,
      energy: 4,
      soreness: 3,
      sleepHours: 7.0,
      exercises: [
        {
          exerciseId: 'Barbell_Bench_Press_-_Medium_Grip',
          exerciseName: 'Barbell Bench Press - Medium Grip',
          primaryMuscles: ['chest'],
          secondaryMuscles: ['front-deltoids', 'triceps'],
          sets: [
            { reps: 8, weightKg: 72.5, rpe: 8 },
            { reps: 8, weightKg: 72.5, rpe: 8.5 },
            { reps: 8, weightKg: 72.5, rpe: 8.5 },
          ],
        },
        {
          exerciseId: 'Hanging_Leg_Raise',
          exerciseName: 'Hanging Leg Raise',
          primaryMuscles: ['abs'],
          secondaryMuscles: ['obliques'],
          sets: [
            { reps: 12, weightKg: 0, rpe: 8 },
            { reps: 12, weightKg: 0, rpe: 8.5 },
          ],
        },
      ],
    },
    {
      id: `log-${daysAgoIso(6)}`,
      dateIso: daysAgoIso(6),
      weightKg: 76.4,
      dietAdherencePct: 90,
      hydrationMet: true,
      hunger: 2,
      energy: 4,
      soreness: 2,
      sleepHours: 7.5,
      exercises: [
        {
          exerciseId: 'Barbell_Squat',
          exerciseName: 'Barbell Squat',
          primaryMuscles: ['quadriceps'],
          secondaryMuscles: ['gluteal', 'hamstring'],
          sets: [
            { reps: 6, weightKg: 90, rpe: 8 },
            { reps: 6, weightKg: 90, rpe: 8 },
            { reps: 6, weightKg: 90, rpe: 8.5 },
          ],
        },
      ],
    },
    {
      id: `log-${daysAgoIso(7)}`,
      dateIso: daysAgoIso(7),
      weightKg: 76.2,
      dietAdherencePct: 85,
      hydrationMet: true,
      hunger: 3,
      energy: 4,
      soreness: 2,
      sleepHours: 7.5,
      cardio: { modality: 'Incline Treadmill Walk', durationMinutes: 35, effortRpe: 6 },
      exercises: [],
    },
    {
      id: `log-${daysAgoIso(8)}`,
      dateIso: daysAgoIso(8),
      weightKg: 75.8,
      dietAdherencePct: 90,
      hydrationMet: true,
      hunger: 2,
      energy: 4,
      soreness: 3,
      sleepHours: 8.0,
      exercises: [
        {
          exerciseId: 'Wide-Grip_Lat_Pulldown',
          exerciseName: 'Wide-Grip Lat Pulldown',
          primaryMuscles: ['lats'],
          secondaryMuscles: ['biceps', 'middle-back'],
          sets: [
            { reps: 10, weightKg: 55, rpe: 8 },
            { reps: 10, weightKg: 55, rpe: 8.5 },
          ],
        },
      ],
    },
    {
      id: `log-${daysAgoIso(9)}`,
      dateIso: daysAgoIso(9),
      weightKg: 75.2,
      dietAdherencePct: 88,
      hydrationMet: true,
      hunger: 2,
      energy: 4,
      soreness: 2,
      sleepHours: 7.5,
      exercises: [
        {
          exerciseId: 'Barbell_Bench_Press_-_Medium_Grip',
          exerciseName: 'Barbell Bench Press - Medium Grip',
          primaryMuscles: ['chest'],
          secondaryMuscles: ['front-deltoids', 'triceps'],
          sets: [
            { reps: 8, weightKg: 70, rpe: 8 },
            { reps: 8, weightKg: 70, rpe: 8 },
          ],
        },
      ],
    },
    {
      id: `log-${daysAgoIso(10)}`,
      dateIso: daysAgoIso(10),
      weightKg: 75.0,
      dietAdherencePct: 85,
      hydrationMet: true,
      hunger: 2,
      energy: 4,
      soreness: 2,
      sleepHours: 7.5,
      cardio: { modality: 'Brisk Outdoor Walk', durationMinutes: 30, effortRpe: 5 },
      exercises: [],
    },
  ];
}
