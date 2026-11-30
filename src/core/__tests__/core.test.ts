import { describe, expect, it } from 'vitest';
import {
  calculateKatchMcArdle,
  calculateMifflinStJeor,
  computeNutritionPlan,
} from '../nutrition/nutritionEngine';
import {
  generateRegionalMealPlan,
  getMealAlternativesCount,
} from '../nutrition/mealPlanner';
import { generateTrainingJourney } from '../training/trainingEngine';
import {
  buildExerciseHistoryMap,
  countTotalPrsAcrossLogs,
  isSetNewPr,
} from '../training/prTracker';
import { generateWeeklyPhysiologyDigest } from '../physiology/weeklyDigest';
import { computeMuscleStimulus } from '../physiology/stimulusTracker';
import { computeConsistencyAndMilestones } from '../physiology/milestones';
import { buildDemoLogs, DEMO_PROFILE } from '../storage/demoData';
import {
  buildOnboardingBaselineRig,
  projectUserPhysique,
} from '../physique/parametricRig';
import { getAllExercises } from '../exercises/exerciseCatalog';
import {
  cmToFeetInches,
  feetInchesToCm,
  formatWeight,
  parseWeightToKg,
} from '../units/units';
import {
  formatNumericDraft,
  parseAndValidateNumericDraft,
} from '../units/numericValidation';
import { MUSCLE_KNOWLEDGE } from '../anatomy/muscleKnowledge';
import anatomyData from '../anatomy/anatomyData.generated.json';
import type { PhysiqueBaseline, UserProfile } from '../types/domain';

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

  it('validates numeric string drafts non-destructively on blur/submit (L-010)', () => {
    const ageSpec = { kind: 'integer' as const, min: 13, max: 100, required: true, label: 'age', unit: 'years' };
    expect(parseAndValidateNumericDraft('', ageSpec).valid).toBe(false);
    expect(parseAndValidateNumericDraft('1', ageSpec).valid).toBe(false);
    expect(parseAndValidateNumericDraft('18', ageSpec)).toEqual({ valid: true, value: 18, error: null });
    expect(parseAndValidateNumericDraft('18.5', ageSpec).valid).toBe(false);

    const weightSpec = { kind: 'decimal' as const, min: 30, max: 250, required: true, label: 'weight', unit: 'kg' };
    expect(parseAndValidateNumericDraft('72.5', weightSpec)).toEqual({ valid: true, value: 72.5, error: null });
    expect(parseAndValidateNumericDraft('72,5', weightSpec)).toEqual({ valid: true, value: 72.5, error: null });
    expect(parseAndValidateNumericDraft('25', weightSpec).valid).toBe(false);

    const bfSpec = { kind: 'decimal' as const, min: 5, max: 55, required: false, label: 'body fat', unit: '%' };
    expect(parseAndValidateNumericDraft('', bfSpec)).toEqual({ valid: true, value: undefined, error: null });
    expect(formatNumericDraft(72.0, 1)).toBe('72');
    expect(formatNumericDraft(undefined, 1)).toBe('');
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
    expect(plan.macros.proteinGrams).toBe(112);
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

describe('Regional Meal Planner & 1-Click Swaps', () => {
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

  it('provides multiple meal swap alternatives across slots while keeping macros fixed', () => {
    const p = makeProfile({ cuisineStyle: 'indian_south_asian', dietaryPattern: 'omnivore', mealsPerDay: 4 });
    const plan = computeNutritionPlan(p);
    expect(getMealAlternativesCount('breakfast', p)).toBeGreaterThanOrEqual(2);
    expect(getMealAlternativesCount('snack', p)).toBeGreaterThanOrEqual(2);

    const firstPass = generateRegionalMealPlan(p, plan, { breakfast: 0 });
    const swapped = generateRegionalMealPlan(p, plan, { breakfast: 1 });
    expect(swapped[0].title).not.toBe(firstPass[0].title);
    expect(swapped[0].calories).toBe(firstPass[0].calories);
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

  it('remediates all 3 v3 anatomy SVG dataset gaps, deduplicates parts, and expands viewBox margin', () => {
    expect(anatomyData.canonicalViewBox).toBe('-170 -80 1064 1680');
    for (const sex of ['male', 'female'] as const) {
      for (const view of ['anterior', 'posterior'] as const) {
        const ids = anatomyData[sex][view].parts.map((p) => p.id);
        expect(new Set(ids).size).toBe(ids.length);
      }
    }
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

describe('Weekly Physiology Digest, Stimulus Heatmap, PRs & Consistency', () => {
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

  it('computes demo logs, PR detection, and 84-day consistency heatmap', () => {
    const demoLogs = buildDemoLogs();
    expect(DEMO_PROFILE.name).toContain('Demo');
    expect(demoLogs.length).toBe(10);

    const history = buildExerciseHistoryMap(demoLogs);
    expect(history['Barbell_Bench_Press_-_Medium_Grip'].bestWeightKg).toBe(75);
    expect(isSetNewPr('Barbell_Bench_Press_-_Medium_Grip', { reps: 10, weightKg: 80 }, history)).toBe(true);
    expect(countTotalPrsAcrossLogs(demoLogs)).toBeGreaterThanOrEqual(2);

    const summary = computeConsistencyAndMilestones(demoLogs);
    expect(summary.cells).toHaveLength(84);
    expect(summary.milestones.some((m) => m.id === 'first-pr' && m.earned)).toBe(true);
  });
});

describe('Parametric Physique Rig (L-006 Topology Parity & Biometric Scaling)', () => {
  it('keeps identical 1M+38C SVG command structure across all 5 baselines, both sexes, both views, and Week 0..24', () => {
    const baselines: PhysiqueBaseline[] = [
      'lean_slender',
      'average_untrained',
      'athletic_active',
      'broad_higher_bf',
      'muscular',
    ];
    for (const sex of ['male', 'female'] as const) {
      for (const baselineKey of baselines) {
        for (const view of ['anterior', 'posterior'] as const) {
          const w0 = buildOnboardingBaselineRig(
            sex,
            baselineKey,
            { heightCm: 162, weightKg: 62 },
            view,
          ).rig;
          const w24 = projectUserPhysique(
            makeProfile({
              sex,
              baselinePhysique: baselineKey,
              heightCm: 192,
              weightKg: 94,
              goal: 'lean_hypertrophy',
              modality: 'commercial_gym',
            }),
            [],
            24,
            view,
          ).rig;

          expect(w0.viewBox).toBe('0 0 360 720');
          expect(w24.viewBox).toBe('0 0 360 720');
          expect(w0.paths.bodySilhouetteD.match(/[MCLZ]/g)?.length).toBe(40);
          expect(w24.paths.bodySilhouetteD.match(/[MCLZ]/g)?.length).toBe(40);
          expect(w24.paths.day1GhostSilhouetteD.match(/[MCLZ]/g)?.length).toBe(40);
          expect(Object.keys(w0.paths.subsurfaceStrokes)).toHaveLength(9);
          expect(Object.keys(w24.paths.subsurfaceStrokes)).toHaveLength(9);
        }
      }
    }
  });
});
