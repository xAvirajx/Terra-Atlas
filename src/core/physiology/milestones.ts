import type { DailyLogEntry } from '../types/domain';
import { countTotalPrsAcrossLogs } from '../training/prTracker';

export interface ConsistencyDayCell {
  dateIso: string;
  intensity: 0 | 1 | 2 | 3; // 0 = rest/none, 1 = check-in/cardio, 2 = strength session, 3 = high volume/adherence
  setsCount: number;
  hasCardio: boolean;
}

export interface MilestoneStamp {
  id: string;
  title: string;
  subtitle: string;
  earned: boolean;
}

export interface ConsistencySummary {
  cells: ConsistencyDayCell[]; // 84 days (12 weeks), oldest -> newest
  totalSessions: number;
  totalVolumeKg: number;
  currentStreakDays: number;
  milestones: MilestoneStamp[];
}

function shiftIsoDate(baseIso: string, deltaDays: number): string {
  const d = new Date(`${baseIso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

export function computeConsistencyAndMilestones(
  logs: DailyLogEntry[],
  referenceDateIso = new Date().toISOString().slice(0, 10),
): ConsistencySummary {
  const byDate = new Map<string, DailyLogEntry>();
  for (const log of logs) {
    byDate.set(log.dateIso, log);
  }

  const totalDays = 84; // 12 weeks
  const cells: ConsistencyDayCell[] = [];

  for (let offset = -(totalDays - 1); offset <= 0; offset++) {
    const iso = shiftIsoDate(referenceDateIso, offset);
    const entry = byDate.get(iso);
    if (!entry) {
      cells.push({ dateIso: iso, intensity: 0, setsCount: 0, hasCardio: false });
      continue;
    }

    const setsCount = entry.exercises.reduce((s, ex) => s + ex.sets.length, 0);
    const hasCardio = Boolean(entry.cardio && entry.cardio.durationMinutes > 0);
    let intensity: 0 | 1 | 2 | 3 = 1;
    if (setsCount >= 9 || (setsCount >= 5 && entry.dietAdherencePct >= 85)) {
      intensity = 3;
    } else if (setsCount > 0 || hasCardio) {
      intensity = 2;
    }

    cells.push({ dateIso: iso, intensity, setsCount, hasCardio });
  }

  let totalVolumeKg = 0;
  let totalSessions = 0;
  for (const log of logs) {
    const sets = log.exercises.reduce((s, ex) => s + ex.sets.length, 0);
    if (sets > 0 || (log.cardio && log.cardio.durationMinutes > 0)) {
      totalSessions += 1;
    }
    for (const ex of log.exercises) {
      for (const s of ex.sets) {
        totalVolumeKg += s.reps * Math.max(0, s.weightKg);
      }
    }
  }

  // Consecutive logged days ending today or yesterday
  let currentStreakDays = 0;
  for (let back = 0; back < 60; back++) {
    const iso = shiftIsoDate(referenceDateIso, -back);
    if (byDate.has(iso)) {
      currentStreakDays += 1;
    } else if (back === 0) {
      continue; // allow today not logged yet if yesterday was logged
    } else {
      break;
    }
  }

  const prCount = countTotalPrsAcrossLogs(logs);

  const milestones: MilestoneStamp[] = [
    {
      id: 'first-week',
      title: 'First Week Logged',
      subtitle: 'Record 5+ daily check-ins',
      earned: logs.length >= 5,
    },
    {
      id: 'seven-day-consistency',
      title: '7-Day Consistency',
      subtitle: 'Log 7 total training or check-in days',
      earned: logs.length >= 7,
    },
    {
      id: 'volume-10k',
      title: '10,000 kg Moved',
      subtitle: `${Math.round(totalVolumeKg).toLocaleString()} kg cumulative volume`,
      earned: totalVolumeKg >= 10000,
    },
    {
      id: 'first-pr',
      title: 'First Personal Record',
      subtitle: 'Beat a previous logged lift benchmark',
      earned: prCount >= 1,
    },
  ];

  return {
    cells,
    totalSessions,
    totalVolumeKg: Math.round(totalVolumeKg),
    currentStreakDays,
    milestones,
  };
}
