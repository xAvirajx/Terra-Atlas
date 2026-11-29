import type { DailyLogEntry, LoggedExerciseEntry, LoggedSet } from '../types/domain';

export interface ExerciseBestRecord {
  bestEstimated1RmKg: number;
  bestWeightKg: number;
  bestReps: number;
  lastDateIso: string;
  lastSets: LoggedSet[];
}

/**
 * Epley estimated 1RM for strength/hypertrophy tracking (bodyweight sets fall back to reps).
 */
export function estimateSetScore(set: LoggedSet): number {
  if (set.weightKg <= 0) return set.reps;
  return Math.round(set.weightKg * (1 + set.reps / 30) * 10) / 10;
}

export function buildExerciseHistoryMap(
  logs: DailyLogEntry[],
): Record<string, ExerciseBestRecord> {
  const sorted = [...logs].sort((a, b) => b.dateIso.localeCompare(a.dateIso));
  const map: Record<string, ExerciseBestRecord> = {};

  for (const log of sorted) {
    for (const ex of log.exercises) {
      if (ex.sets.length === 0) continue;
      let topScore = 0;
      let topWeight = 0;
      let topReps = 0;
      for (const s of ex.sets) {
        const sc = estimateSetScore(s);
        if (sc > topScore) topScore = sc;
        if (s.weightKg > topWeight) topWeight = s.weightKg;
        if (s.reps > topReps) topReps = s.reps;
      }

      const prev = map[ex.exerciseId];
      if (!prev) {
        map[ex.exerciseId] = {
          bestEstimated1RmKg: topScore,
          bestWeightKg: topWeight,
          bestReps: topReps,
          lastDateIso: log.dateIso,
          lastSets: ex.sets,
        };
      } else {
        if (topScore > prev.bestEstimated1RmKg) prev.bestEstimated1RmKg = topScore;
        if (topWeight > prev.bestWeightKg) prev.bestWeightKg = topWeight;
        if (topReps > prev.bestReps) prev.bestReps = topReps;
      }
    }
  }

  return map;
}

export function isSetNewPr(
  exerciseId: string,
  candidateSet: LoggedSet,
  history: Record<string, ExerciseBestRecord>,
): boolean {
  const prev = history[exerciseId];
  if (!prev) return false;
  return estimateSetScore(candidateSet) > prev.bestEstimated1RmKg;
}

export function countTotalPrsAcrossLogs(logs: DailyLogEntry[]): number {
  const chronological = [...logs].sort((a, b) => a.dateIso.localeCompare(b.dateIso));
  const runningBest: Record<string, number> = {};
  let prCount = 0;

  for (const log of chronological) {
    for (const ex of log.exercises) {
      let sessionBest = 0;
      for (const s of ex.sets) {
        const sc = estimateSetScore(s);
        if (sc > sessionBest) sessionBest = sc;
      }
      if (sessionBest <= 0) continue;
      const prev = runningBest[ex.exerciseId];
      if (typeof prev === 'number' && sessionBest > prev) {
        prCount += 1;
      }
      runningBest[ex.exerciseId] = typeof prev === 'number' ? Math.max(prev, sessionBest) : sessionBest;
    }
  }

  return prCount;
}

export function getSuggestedTargetForExercise(
  exId: string,
  history: Record<string, ExerciseBestRecord>,
  fallbackSetsCount: number,
  isBodyweight: boolean,
): LoggedSet[] {
  const prev = history[exId];
  if (prev && prev.lastSets.length > 0) {
    return Array.from({ length: fallbackSetsCount }, (_, i) => {
      const ref = prev.lastSets[Math.min(i, prev.lastSets.length - 1)];
      return {
        reps: ref.reps,
        weightKg: ref.weightKg,
        rpe: ref.rpe ?? 8,
      };
    });
  }
  return Array.from({ length: fallbackSetsCount }, () => ({
    reps: 10,
    weightKg: isBodyweight ? 0 : 20,
    rpe: 8,
  }));
}

export function formatExerciseCue(ex: LoggedExerciseEntry): string {
  if (ex.sets.length === 0) return 'No sets';
  const s = ex.sets[0];
  return s.weightKg > 0 ? `${ex.sets.length} x ${s.reps} @ ${s.weightKg} kg` : `${ex.sets.length} x ${s.reps} BW`;
}
