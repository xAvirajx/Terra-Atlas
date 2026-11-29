import type {
  ExerciseRecord,
  InteractiveMuscleId,
  PhysiqueGoal,
  TrainingModality,
  UserProfile,
} from '../types/domain';
import { filterExercisesForUser } from '../exercises/exerciseCatalog';

export interface PrescribedExercise {
  exercise: ExerciseRecord;
  sets: number;
  repRange: string;
  restSeconds: number;
  progressionCue: string;
}

export interface TrainingDayPlan {
  dayIndex: number;
  title: string;
  focusMuscles: InteractiveMuscleId[];
  exercises: PrescribedExercise[];
  conditioningNote?: string;
}

export interface TrainingJourneyPlan {
  splitName: string;
  modalityLabel: string;
  daysPerWeek: number;
  progressionRule: string;
  days: TrainingDayPlan[];
}

function getPrescribedVolume(goal: PhysiqueGoal, isCompound: boolean): { sets: number; repRange: string; restSeconds: number } {
  if (goal === 'strength_power') {
    return isCompound
      ? { sets: 4, repRange: '4 to 6 reps', restSeconds: 150 }
      : { sets: 3, repRange: '8 to 10 reps', restSeconds: 90 };
  }
  if (goal === 'endurance') {
    return { sets: 3, repRange: '12 to 16 reps', restSeconds: 60 };
  }
  if (goal === 'fat_loss') {
    return isCompound
      ? { sets: 3, repRange: '6 to 10 reps', restSeconds: 105 }
      : { sets: 3, repRange: '10 to 15 reps', restSeconds: 60 };
  }
  // Lean hypertrophy / recomposition
  return isCompound
    ? { sets: 3, repRange: '6 to 10 reps', restSeconds: 120 }
    : { sets: 3, repRange: '10 to 15 reps', restSeconds: 75 };
}

function pickBestExercisesForSlots(
  muscles: InteractiveMuscleId[],
  modality: TrainingModality,
  profile: UserProfile,
  maxPerMuscle = 1,
  usedIds = new Set<string>(),
): ExerciseRecord[] {
  const picked: ExerciseRecord[] = [];
  for (const muscle of muscles) {
    const candidates = filterExercisesForUser(muscle, modality, profile.equipment).filter(
      (ex) => ex.primaryMuscles.includes(muscle) && !usedIds.has(ex.id),
    );
    let count = 0;
    for (const c of candidates) {
      if (count >= maxPerMuscle) break;
      picked.push(c);
      usedIds.add(c.id);
      count++;
    }
  }
  return picked;
}

const MODALITY_LABELS: Record<TrainingModality, string> = {
  commercial_gym: 'Commercial Gym Resistance Split',
  home_dumbbells: 'Home Dumbbells, Bands & Bench',
  calisthenics: 'Bodyweight & Calisthenics Ladder',
  cardio: 'Aerobic Zone-2 & Interval Conditioning',
  hybrid: 'Hybrid Strength + Conditioning',
};

export function generateTrainingJourney(profile: UserProfile): TrainingJourneyPlan {
  const daysCount = Math.min(6, Math.max(2, profile.daysPerWeek));
  const usedIds = new Set<string>();

  const progressionRule =
    profile.goal === 'strength_power'
      ? 'Add 2.5 kg (or 5 lb) when all prescribed sets hit the top of the rep range at RPE <= 8.5.'
      : profile.modality === 'calisthenics'
        ? 'Progress leverage or add 1 to 2 clean reps per set each week before moving to the next variation.'
        : 'Double progression: climb from bottom to top of the rep range across all sets, then increase load by 2.5% to 5%.';

  if (profile.modality === 'cardio') {
    const cardioTemplates: Array<{ title: string; focus: InteractiveMuscleId[]; note: string }> = [
      {
        title: 'Zone-2 Aerobic Base + Core Stability',
        focus: ['quadriceps', 'calves', 'abs'],
        note: '35 to 45 min conversational Zone-2 pace (65% to 75% HRmax) followed by trunk endurance work.',
      },
      {
        title: 'VO2 Interval Conditioning + Posterior Chain',
        focus: ['hamstring', 'gluteal', 'lower-back'],
        note: '6 x 3 min crisp aerobic intervals with 2 min easy recovery, plus hip-hinge strength.',
      },
      {
        title: 'Tempo Run / Ride + Upper Posture Circuit',
        focus: ['middle-back', 'chest', 'obliques'],
        note: '20 min steady threshold block plus scapular and torso durability work.',
      },
    ];

    const days: TrainingDayPlan[] = Array.from({ length: daysCount }, (_, idx) => {
      const tpl = cardioTemplates[idx % cardioTemplates.length];
      const exercises = pickBestExercisesForSlots(tpl.focus, profile.modality, profile, 1, usedIds).map(
        (ex) => ({
          exercise: ex,
          ...getPrescribedVolume('endurance', ex.mechanic === 'compound'),
          progressionCue: 'Focus on crisp cadence and nasal-breathable pacing.',
        }),
      );
      return {
        dayIndex: idx + 1,
        title: tpl.title,
        focusMuscles: tpl.focus,
        exercises,
        conditioningNote: tpl.note,
      };
    });

    return {
      splitName: `${daysCount}-Day Aerobic & Movement Durability Plan`,
      modalityLabel: MODALITY_LABELS[profile.modality],
      daysPerWeek: daysCount,
      progressionRule: 'Increase total weekly Zone-2 duration by ~10% every 2 weeks while keeping hard intervals capped at 2 sessions/week.',
      days,
    };
  }

  let splitName = 'Full Body Foundation';
  let templates: Array<{ title: string; muscles: InteractiveMuscleId[]; note?: string }> = [];

  if (daysCount <= 3) {
    splitName = `${daysCount}-Day Full Body Split`;
    const fullBodyTemplates: Array<{ title: string; muscles: InteractiveMuscleId[]; note?: string }> = [
      {
        title: 'Full Body A (Squat, Horizontal Push & Row)',
        muscles: ['quadriceps', 'chest', 'middle-back', 'front-deltoids', 'abs'],
      },
      {
        title: 'Full Body B (Hip Hinge, Vertical Pull & Arms)',
        muscles: ['hamstring', 'gluteal', 'lats', 'biceps', 'triceps', 'calves'],
      },
      {
        title: 'Full Body C (Unilateral Lower, Overhead & Posture)',
        muscles: ['quadriceps', 'abductors', 'chest', 'back-deltoids', 'obliques'],
      },
    ];
    templates = fullBodyTemplates.slice(0, daysCount);
  } else if (daysCount === 4) {
    splitName = '4-Day Upper / Lower Split';
    templates = [
      {
        title: 'Upper A (Horizontal Emphasis)',
        muscles: ['chest', 'middle-back', 'front-deltoids', 'biceps', 'triceps'],
      },
      {
        title: 'Lower A (Quad & Core Emphasis)',
        muscles: ['quadriceps', 'hamstring', 'calves', 'abs'],
      },
      {
        title: 'Upper B (Vertical Emphasis)',
        muscles: ['lats', 'trapezius', 'chest', 'back-deltoids', 'forearm'],
      },
      {
        title: 'Lower B (Posterior Chain & Glutes)',
        muscles: ['hamstring', 'gluteal', 'abductors', 'adductor', 'lower-back'],
      },
    ];
  } else {
    splitName = `${daysCount}-Day Push / Pull / Legs`;
    const pplTemplates: Array<{ title: string; muscles: InteractiveMuscleId[]; note?: string }> = [
      { title: 'Push A (Chest, Anterior Delts & Triceps)', muscles: ['chest', 'front-deltoids', 'triceps'] },
      { title: 'Pull A (Lats, Middle Back & Biceps)', muscles: ['lats', 'middle-back', 'back-deltoids', 'biceps'] },
      { title: 'Legs A (Quads, Hamstrings, Calves & Core)', muscles: ['quadriceps', 'hamstring', 'calves', 'abs'] },
      { title: 'Push B (Overhead & Chest Volume)', muscles: ['front-deltoids', 'chest', 'triceps', 'obliques'] },
      { title: 'Pull B (Upper Back, Traps & Forearms)', muscles: ['middle-back', 'trapezius', 'lats', 'forearm'] },
      { title: 'Legs B (Glutes, Abductors & Posterior)', muscles: ['gluteal', 'hamstring', 'abductors', 'calves'] },
    ];
    templates = pplTemplates.slice(0, daysCount);
  }

  const days: TrainingDayPlan[] = templates.map((tpl, idx) => {
    const chosen = pickBestExercisesForSlots(tpl.muscles, profile.modality, profile, 1, usedIds);
    return {
      dayIndex: idx + 1,
      title: tpl.title,
      focusMuscles: tpl.muscles,
      conditioningNote:
        profile.modality === 'hybrid'
          ? 'Add 20 min Zone-2 aerobic work post-session or on rest days.'
          : undefined,
      exercises: chosen.map((ex) => {
        const vol = getPrescribedVolume(profile.goal, ex.mechanic === 'compound');
        return {
          exercise: ex,
          ...vol,
          progressionCue:
            ex.equipment === 'bodyweight'
              ? 'Control a 2-second lowering tempo and pause cleanly.'
              : 'Leave 1 to 2 reps in reserve (RIR 1-2) on working sets.',
        };
      }),
    };
  });

  return {
    splitName,
    modalityLabel: MODALITY_LABELS[profile.modality],
    daysPerWeek: daysCount,
    progressionRule,
    days,
  };
}
