import exercisesData from '../../data/exercises.generated.json';
import type {
  EquipmentItem,
  ExerciseRecord,
  InteractiveMuscleId,
  TrainingModality,
} from '../types/domain';

const ALL_EXERCISES = exercisesData as ExerciseRecord[];

export function getAllExercises(): ExerciseRecord[] {
  return ALL_EXERCISES;
}

export function getExerciseById(id: string): ExerciseRecord | undefined {
  return ALL_EXERCISES.find((ex) => ex.id === id);
}

const MODALITY_ALLOWED_EQUIPMENT: Record<TrainingModality, Set<string>> = {
  commercial_gym: new Set([
    'barbell',
    'dumbbell',
    'cable',
    'machine',
    'e-z curl bar',
    'kettlebells',
    'bands',
    'bodyweight',
    'exercise ball',
    'medicine ball',
    'foam roll',
    'other',
  ]),
  home_dumbbells: new Set([
    'dumbbell',
    'bands',
    'kettlebells',
    'bodyweight',
    'exercise ball',
    'medicine ball',
    'foam roll',
  ]),
  calisthenics: new Set(['bodyweight', 'bands']),
  cardio: new Set(['bodyweight', 'bands', 'medicine ball', 'foam roll']),
  hybrid: new Set([
    'barbell',
    'dumbbell',
    'kettlebells',
    'cable',
    'machine',
    'bands',
    'bodyweight',
    'exercise ball',
    'medicine ball',
  ]),
};

export function mapUserEquipmentToDb(equipment: EquipmentItem[]): Set<string> {
  const allowed = new Set<string>(['bodyweight']);
  for (const item of equipment) {
    if (item === 'bench' || item === 'pull_up_bar' || item === 'dip_bars' || item === 'cardio_machine') {
      allowed.add('bodyweight');
      allowed.add('other');
    } else {
      allowed.add(item);
    }
  }
  return allowed;
}

export function filterExercisesForUser(
  muscleId: InteractiveMuscleId | null,
  modality: TrainingModality,
  userEquipment: EquipmentItem[],
  searchQuery = '',
): ExerciseRecord[] {
  const modalitySet = MODALITY_ALLOWED_EQUIPMENT[modality];
  const eqSet = userEquipment.length > 0 ? mapUserEquipmentToDb(userEquipment) : modalitySet;
  const query = searchQuery.trim().toLowerCase();

  const filtered = ALL_EXERCISES.filter((ex) => {
    const matchesMuscle =
      muscleId === null ||
      ex.primaryMuscles.includes(muscleId) ||
      ex.secondaryMuscles.includes(muscleId);
    if (!matchesMuscle) return false;

    const eq = ex.equipment || 'bodyweight';
    const allowedByModality =
      modality === 'commercial_gym' ? true : modalitySet.has(eq) && eqSet.has(eq);

    if (!allowedByModality) return false;

    if (query) {
      return (
        ex.name.toLowerCase().includes(query) ||
        ex.equipment.toLowerCase().includes(query) ||
        ex.category.toLowerCase().includes(query)
      );
    }
    return true;
  });

  // Sort primary muscle matches ahead of secondary matches, and compound mechanics ahead of isolation
  return filtered.sort((a, b) => {
    if (muscleId) {
      const aPrimary = a.primaryMuscles.includes(muscleId) ? 0 : 1;
      const bPrimary = b.primaryMuscles.includes(muscleId) ? 0 : 1;
      if (aPrimary !== bPrimary) return aPrimary - bPrimary;
    }
    const aComp = a.mechanic === 'compound' ? 0 : 1;
    const bComp = b.mechanic === 'compound' ? 0 : 1;
    if (aComp !== bComp) return aComp - bComp;
    return a.name.localeCompare(b.name);
  });
}

export function findExerciseSubstitutions(
  exercise: ExerciseRecord,
  modality: TrainingModality,
  userEquipment: EquipmentItem[],
  limit = 4,
): ExerciseRecord[] {
  const primary = exercise.primaryMuscles[0] ?? null;
  if (!primary) return [];
  return filterExercisesForUser(primary, modality, userEquipment)
    .filter((candidate) => candidate.id !== exercise.id)
    .slice(0, limit);
}

/**
 * Public-domain (Unlicense) image URL from yuhonas/free-exercise-db.
 * Returns null cleanly when unavailable so UI renders anatomical fallback without broken hotlinks.
 */
export function getFreeExerciseImageUrl(relativePath: string | undefined): string | null {
  if (!relativePath) return null;
  return `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${relativePath}`;
}
