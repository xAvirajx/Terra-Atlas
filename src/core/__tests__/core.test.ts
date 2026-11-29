import { describe, expect, it } from 'vitest';
import {
  calculateKatchMcArdle,
  calculateMifflinStJeor,
  computeNutritionPlan,
} from '../nutrition/nutritionEngine';
import { generateRegionalMealPlan } from '../nutrition/mealPlanner';
import { generateTrainingJourney } from '../training/trainingEngine';
import { generateWeeklyPhysiologyDigest } from '../physiology/weeklyDigest';
import { computeMuscleStimulus } from '../physiology/stimulusTracker';
import {
  buildParametricPhysiquePaths,
  getBaselineParams,
  projectPhysiqueParams,
} from '../physique/parametricRig';
import { getAllExercises } from '../exercises/exerciseCatalog';
import {
  cmToFeetInches,
  feetInchesToCm,
  formatWeight,
  parseWeightToKg,
} from '../units/units';
import { MUSCLE_KNOWLEDGE } from '../anatomy/muscleKnowledge';
import anatomyData from '../anatomy/anatomyData.generated.json';
import type { UserProfile } from '../types/domain';

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    name: 'Test Athlete',
    age: 26,
    sex: 'male',
    heightCm: 178,
    weightKg: 72,
    bodyFatPercent: 16,
    bodyFatMeasured: false,
    activityMultiplier: 1.55,
    baselinePhysique: 'average_untrained',
    goal: 'lean_hypertrophy',
    modality: 'commercial_gym',
    equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'bodyweight'],
    daysPerWeek: 4,
    cuisineStyle: 'indian_south_asian',
    dietaryPattern: 'omnivore',
    mealsPerDay: 4,
    allergies: [],
    unitPreference: 'metric',
    createdAtIso: '2026-11-01T00:00:00Z',
    ...overrides,
  };
}

describe('Core Units (L-004 Canonical SI Integrity)', () => {
  it('preserves kg and cm across metric/imperial round-trips', () => {
    const kg = 74.5;
    const imp = formatWeight(kg, 'imperial');
    const backToKg = parseWeightToKg(imp.value, 'imperial');
    expect(Math.abs(backToKg - kg)).toBeLessThan(0.1);

    const cm = 178;
    const { feet, inches } = cmToFeetInches(cm);
    const backToCm = feetInchesToCm(feet, inches);
    expect(Math.abs(backToCm - cm)).toBeLessThan(2);
  });
});

describe('Nutrition Engine (PDF Benchmark Archetypes)', () => {
  it('matches Archetype 1: Male 26y 178cm 72kg ~16% BF Gym Lean Bulk (1.55x)', () => {
    const p = makeProfile();
    expect(Math.round(calculateMifflinStJeor(72, 178, 26, 'male'))).toBe(1708);
    expect(Math.round(calculateKatchMcArdle(72, 16))).toBe(1676);

    const plan = computeNutritionPlan(p);
    expect(plan.estimatedTdee).toBe(2647);
    expect(plan.dailyCalories).toBe(2950);
    expect(plan.macros.proteinGrams).toBe(137);
    expect(plan.macros.fatGrams).toBeGreaterThanOrEqual(Math.ceil(72 * 0.7));
  });

  it('matches Archetype 2: Female 28y 165cm 66kg ~29% BF Home + Cardio Cut (1.45x)', () => {
    const p = makeProfile({
      age: 28,
      sex: 'female',
      heightCm: 165,
      weightKg: 66,
      bodyFatPercent: 29,
      activityMultiplier: 1.45,
      goal: 'fat_loss',
      modality: 'hybrid',
    });
    expect(Math.round(calculateMifflinStJeor(66, 165, 28, 'female'))).toBe(1390);
    expect(Math.round(calculateKatchMcArdle(66, 29))).toBe(1382);

    const plan = computeNutritionPlan(p);
    expect(plan.estimatedTdee).toBe(2016);
    expect(plan.dailyCalories).toBe(1500);
    expect(plan.macros.proteinGrams).toBe(112); // ~2.4 g/kg LBM
    expect(plan.macros.fatGrams).toBe(47);
  });

  it('matches Archetype 3: Male 30y 175cm 78kg ~21% BF Calisthenics Recomp (1.50x)', () => {
    const p = makeProfile({
      age: 30,
      sex: 'male',
      heightCm: 175,
      weightKg: 78,
      bodyFatPercent: 21,
      activityMultiplier: 1.5,
      goal: 'recomposition',
      modality: 'calisthenics',
    });
    expect(Math.round(calculateMifflinStJeor(78, 175, 30, 'male'))).toBe(1729);
    expect(Math.round(calculateKatchMcArdle(78, 21))).toBe(1701);

    const plan = computeNutritionPlan(p);
    expect(plan.estimatedTdee).toBe(2593);
    expect(plan.dailyCalories).toBe(2450);
    expect(plan.macros.proteinGrams).toBe(156);
  });

  it('triggers 3-week empirical adjustment and 14-day plateau diet break safely', () => {
    const p = makeProfile({ goal: 'fat_loss', weightKg: 80 });
    const base = computeNutritionPlan(p);
    const adjusted = computeNutritionPlan(p, {
      weeksOnPlan: 3,
      observedWeeklyWeightChangeKg: 0,
      plateauDays: 15,
      avgRecentHunger: 4.3,
    });
    expect(adjusted.dailyCalories).toBe(base.dailyCalories - 100);
    expect(adjusted.dietBreakSuggested).toBe(true);
  });
});

describe('Regional Meal Planner', () => {
  it('generates requested meal count matching dietary pattern and allergies', () => {
    const p = makeProfile({
      cuisineStyle: 'indian_south_asian',
      dietaryPattern: 'vegetarian',
      mealsPerDay: 4,
      allergies: ['eggs'],
    });
    const plan = computeNutritionPlan(p);
    const meals = generateRegionalMealPlan(p, plan);
    expect(meals).toHaveLength(4);
    expect(meals.every((m) => m.proteinGrams >= 20 && m.items.length >= 2)).toBe(true);
  });
});

describe('Bundled Free Exercise DB & Anatomy Registry', () => {
  it('bundles all 876 exercises with 100% valid InteractiveMuscleId mapping', () => {
    const all = getAllExercises();
    expect(all.length).toBe(876);
    const validIds = new Set(Object.keys(MUSCLE_KNOWLEDGE));
    for (const ex of all) {
      expect(ex.primaryMuscles.length).toBeGreaterThan(0);
      for (const m of [...ex.primaryMuscles, ...ex.secondaryMuscles]) {
        expect(validIds.has(m)).toBe(true);
      }
    }
  });

  it('remediates all 3 v3 anatomy SVG dataset gaps across male & female models', () => {
    const maleBackIds = new Set(anatomyData.male.posterior.parts.map((p) => p.id));
    const femaleBackIds = new Set(anatomyData.female.posterior.parts.map((p) => p.id));

    expect(maleBackIds.has('lats')).toBe(true);
    expect(maleBackIds.has('middle-back')).toBe(true);
    expect(maleBackIds.has('abductors')).toBe(true);

    expect(femaleBackIds.has('lats')).toBe(true);
    expect(femaleBackIds.has('middle-back')).toBe(true);
    expect(femaleBackIds.has('abductors')).toBe(true);
    expect(femaleBackIds.has('head')).toBe(true);
    expect(femaleBackIds.has('ankles')).toBe(true);
  });

  it('generates equipment-compliant calisthenics training split without barbell machines', () => {
    const p = makeProfile({
      modality: 'calisthenics',
      equipment: ['bodyweight', 'pull_up_bar'],
      daysPerWeek: 4,
    });
    const journey = generateTrainingJourney(p);
    expect(journey.days).toHaveLength(4);
    for (const day of journey.days) {
      expect(day.exercises.length).toBeGreaterThan(0);
      for (const item of day.exercises) {
        expect(['bodyweight', 'bands']).toContain(item.exercise.equipment);
      }
    }
  });
});

describe('Weekly Physiology Digest & Stimulus Heatmap', () => {
  it('reassures week 1 scale jump >1 kg as glycogen/fluid rather than adipose gain', () => {
    const digest = generateWeeklyPhysiologyDigest({
      weekNumber: 1,
      goal: 'lean_hypertrophy',
      modality: 'commercial_gym',
      adherencePct: 90,
      weightChangeWeekKg: 1.4,
      avgHunger: 2.5,
      consecutiveHighHungerDays: 0,
      plateauDays: 0,
      weeklySetsTotal: 32,
    });
    expect(digest.reactiveCallout?.tone).toBe('sage');
    expect(digest.reactiveCallout?.guidance).toContain('glycogen');
    expect(digest.disclaimer).toContain('not medical diagnosis');
  });

  it('computes live recovery state from logged workouts', () => {
    const stimulus = computeMuscleStimulus(
      [
        {
          id: '1',
          dateIso: '2026-11-29',
          dietAdherencePct: 95,
          hydrationMet: true,
          hunger: 3,
          energy: 4,
          soreness: 2,
          sleepHours: 7.5,
          exercises: [
            {
              exerciseId: 'Barbell_Bench_Press_-_Medium_Grip',
              exerciseName: 'Barbell Bench Press',
              primaryMuscles: ['chest'],
              secondaryMuscles: ['front-deltoids', 'triceps'],
              sets: [
                { reps: 8, weightKg: 70 },
                { reps: 8, weightKg: 70 },
                { reps: 8, weightKg: 70 },
              ],
            },
          ],
        },
      ],
      '2026-11-29',
    );
    expect(stimulus.chest.state).toBe('trained_today');
    expect(stimulus.chest.weeklySets).toBe(3);
    expect(stimulus['front-deltoids'].weeklySets).toBe(1.5);
  });
});

describe('Parametric Physique Rig (L-006 Topology Parity)', () => {
  it('keeps identical SVG command structure across Week 0 and Week 24 for both sexes', () => {
    for (const sex of ['male', 'female'] as const) {
      const base = getBaselineParams('broad_higher_bf');
      const w0 = buildParametricPhysiquePaths(
        sex,
        projectPhysiqueParams(sex === 'male' ? 'broad_higher_bf' : 'average_untrained', 'fat_loss', 'hybrid', 0),
        base,
      );
      const w24 = buildParametricPhysiquePaths(
        sex,
        projectPhysiqueParams(sex === 'male' ? 'broad_higher_bf' : 'average_untrained', 'fat_loss', 'hybrid', 24),
        base,
      );
      const cmdCount0 = w0.silhouettePath.match(/[MCLZ]/g)?.length;
      const cmdCount24 = w24.silhouettePath.match(/[MCLZ]/g)?.length;
      expect(cmdCount0).toBe(cmdCount24);
      expect(w0.definitionPaths.length).toBe(w24.definitionPaths.length);
    }
  });
});
