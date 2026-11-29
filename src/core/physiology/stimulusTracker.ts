import type {
  DailyLogEntry,
  InteractiveMuscleId,
  MuscleStimulusSummary,
  RecoveryState,
} from '../types/domain';
import { MUSCLE_KNOWLEDGE } from '../anatomy/muscleKnowledge';

export function computeMuscleStimulus(
  logs: DailyLogEntry[],
  referenceDateIso = new Date().toISOString().slice(0, 10),
): Record<InteractiveMuscleId, MuscleStimulusSummary> {
  const refMs = new Date(`${referenceDateIso}T12:00:00Z`).getTime();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

  const summary = {} as Record<InteractiveMuscleId, MuscleStimulusSummary>;
  const allMuscleIds = Object.keys(MUSCLE_KNOWLEDGE) as InteractiveMuscleId[];

  for (const id of allMuscleIds) {
    summary[id] = {
      muscleId: id,
      weeklySets: 0,
      hoursSinceLastTrained: null,
      state: 'neutral',
    };
  }

  for (const log of logs) {
    const logMs = new Date(`${log.dateIso}T12:00:00Z`).getTime();
    if (!Number.isFinite(logMs)) continue;
    const diffMs = refMs - logMs;
    if (diffMs < 0) continue;
    const hoursAgo = Math.round(diffMs / (1000 * 60 * 60));
    const withinWeek = diffMs <= sevenDaysMs;

    for (const ex of log.exercises) {
      const setCount = ex.sets.length;
      if (setCount <= 0) continue;

      for (const m of ex.primaryMuscles) {
        if (!summary[m]) continue;
        if (withinWeek) summary[m].weeklySets += setCount;
        if (
          summary[m].hoursSinceLastTrained === null ||
          hoursAgo < summary[m].hoursSinceLastTrained!
        ) {
          summary[m].hoursSinceLastTrained = hoursAgo;
        }
      }

      for (const m of ex.secondaryMuscles) {
        if (!summary[m]) continue;
        if (withinWeek) summary[m].weeklySets += Math.round(setCount * 0.5 * 10) / 10;
        if (
          summary[m].hoursSinceLastTrained === null ||
          hoursAgo < summary[m].hoursSinceLastTrained!
        ) {
          summary[m].hoursSinceLastTrained = hoursAgo;
        }
      }
    }
  }

  for (const id of allMuscleIds) {
    const item = summary[id];
    let state: RecoveryState = 'neutral';
    if (item.hoursSinceLastTrained !== null) {
      if (item.hoursSinceLastTrained <= 18) {
        state = 'trained_today';
      } else if (item.hoursSinceLastTrained <= 48 || item.weeklySets >= 14) {
        state = 'recovering';
      } else {
        state = 'fresh';
      }
    }
    item.state = state;
  }

  return summary;
}
