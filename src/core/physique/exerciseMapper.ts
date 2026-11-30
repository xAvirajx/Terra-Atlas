import { getExerciseById } from '../exercises/exerciseCatalog';
import type { TrainingJourneyPlan } from '../training/trainingEngine';
import type {
  DailyLogEntry,
  ExerciseRecord,
  LoggedExerciseEntry,
  TrainingModality as DomainModality,
} from '../types/domain';
import { ALL_REGION_IDS } from './constants';
import type {
  AnatomicalRegionId,
  CardioMode,
  ExerciseStimulusMap,
  FreeExerciseRecord,
  LoggedWeeklyExercise,
} from './types';

function emptyRegionRecord(): Record<AnatomicalRegionId, number> {
  return {
    neckTraps: 0,
    deltoidsLateral: 0,
    deltoidsPosterior: 0,
    pectoralsUpper: 0,
    pectoralsLower: 0,
    lats: 0,
    biceps: 0,
    triceps: 0,
    forearms: 0,
    coreObliques: 0,
    glutes: 0,
    quadriceps: 0,
    hamstrings: 0,
    calves: 0,
  };
}

type CanonicalRawSlug =
  | 'chest'
  | 'shoulders'
  | 'back_deltoids'
  | 'lats'
  | 'middle_back'
  | 'lower_back'
  | 'traps'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abdominals'
  | 'glutes'
  | 'abductors'
  | 'adductors'
  | 'quadriceps'
  | 'hamstrings'
  | 'calves';

export function normalizeSlug(raw: string): CanonicalRawSlug | null {
  const s = raw.toLowerCase().trim();
  if (s === 'chest') return 'chest';
  if (s === 'shoulders' || s === 'front-deltoids') return 'shoulders';
  if (s === 'back-deltoids') return 'back_deltoids';
  if (s === 'lats') return 'lats';
  if (s === 'middle back' || s === 'middle-back' || s === 'upper-back') return 'middle_back';
  if (s === 'lower back' || s === 'lower-back') return 'lower_back';
  if (s === 'traps' || s === 'trapezius' || s === 'neck') return 'traps';
  if (s === 'biceps') return 'biceps';
  if (s === 'triceps') return 'triceps';
  if (s === 'forearms' || s === 'forearm') return 'forearms';
  if (s === 'abdominals' || s === 'abs' || s === 'obliques') return 'abdominals';
  if (s === 'glutes' || s === 'gluteal') return 'glutes';
  if (s === 'abductors') return 'abductors';
  if (s === 'adductors' || s === 'adductor') return 'adductors';
  if (s === 'quadriceps') return 'quadriceps';
  if (s === 'hamstrings' || s === 'hamstring') return 'hamstrings';
  if (s === 'calves') return 'calves';
  return null;
}

function defaultSlugToRegions(slug: CanonicalRawSlug): Array<[AnatomicalRegionId, number]> {
  switch (slug) {
    case 'chest':
      return [
        ['pectoralsLower', 0.6],
        ['pectoralsUpper', 0.4],
      ];
    case 'shoulders':
      return [['deltoidsLateral', 1.0]];
    case 'back_deltoids':
      return [['deltoidsPosterior', 1.0]];
    case 'lats':
      return [['lats', 1.0]];
    case 'middle_back':
      return [
        ['lats', 0.65],
        ['neckTraps', 0.35],
      ];
    case 'lower_back':
    case 'abdominals':
      return [['coreObliques', 1.0]];
    case 'traps':
      return [['neckTraps', 1.0]];
    case 'biceps':
      return [['biceps', 1.0]];
    case 'triceps':
      return [['triceps', 1.0]];
    case 'forearms':
      return [['forearms', 1.0]];
    case 'glutes':
    case 'abductors':
      return [['glutes', 1.0]];
    case 'adductors':
      return [
        ['quadriceps', 0.65],
        ['glutes', 0.35],
      ];
    case 'quadriceps':
      return [['quadriceps', 1.0]];
    case 'hamstrings':
      return [['hamstrings', 1.0]];
    case 'calves':
      return [['calves', 1.0]];
  }
}

export function detectCardioMode(text: string): CardioMode {
  const t = text.toLowerCase();
  if (/running|treadmill.*run|jogging|trail running|sprint/i.test(t)) return 'running';
  if (/bicycling|cycling|bike/i.test(t)) return 'cycling';
  return 'other';
}

interface ClassificationResult {
  isCardio: boolean;
  cardioMode: CardioMode;
  isStretching: boolean;
  primary: Array<[AnatomicalRegionId, number]>;
  secondary: Array<[AnatomicalRegionId, number]>;
  qualityBias: Partial<Record<AnatomicalRegionId, number>>;
}

function inferMechanic(ex: FreeExerciseRecord): 'compound' | 'isolation' {
  if (ex.mechanic === 'compound' || ex.mechanic === 'isolation') return ex.mechanic;
  const sec = ex.rawSecondaryMuscles ?? ex.secondaryMuscles ?? [];
  return sec.length >= 2 ? 'compound' : 'isolation';
}

function classifySingleExercise(ex: FreeExerciseRecord): ClassificationResult {
  const combinedText = `${ex.name} ${ex.id}`.toLowerCase();
  if (ex.category === 'cardio') {
    return {
      isCardio: true,
      cardioMode: detectCardioMode(combinedText),
      isStretching: false,
      primary: [],
      secondary: [],
      qualityBias: {},
    };
  }

  if (
    ex.category === 'stretching' ||
    (ex.force === 'static' && /stretch|-smr|foam|pose/i.test(combinedText))
  ) {
    return {
      isCardio: false,
      cardioMode: 'none',
      isStretching: true,
      primary: [],
      secondary: [],
      qualityBias: {},
    };
  }

  const rawPrimary = (ex.rawPrimaryMuscles?.length ? ex.rawPrimaryMuscles : ex.primaryMuscles)
    .map(normalizeSlug)
    .filter((s): s is CanonicalRawSlug => s !== null);
  const rawSecondary = (
    ex.rawSecondaryMuscles?.length ? ex.rawSecondaryMuscles : ex.secondaryMuscles
  )
    .map(normalizeSlug)
    .filter((s): s is CanonicalRawSlug => s !== null);

  const mechanic = inferMechanic(ex);
  const primarySlug = rawPrimary[0];
  const qualityBias: Partial<Record<AnatomicalRegionId, number>> = {};

  let primary: Array<[AnatomicalRegionId, number]> = [];
  let secondary: Array<[AnatomicalRegionId, number]> = [];

  if (primarySlug === 'chest') {
    const isInclineUpper =
      /incline.*(bench|press|fly|chest)|clavicular|decline push[- ]up|feet elevated/i.test(
        combinedText,
      );
    if (isInclineUpper) {
      primary = [
        ['pectoralsUpper', 0.75],
        ['pectoralsLower', 0.25],
      ];
      secondary = [
        ['deltoidsLateral', 0.6],
        ['triceps', 0.4],
      ];
    } else {
      primary = [
        ['pectoralsLower', 0.7],
        ['pectoralsUpper', 0.3],
      ];
      secondary = [
        ['triceps', 0.55],
        ['deltoidsLateral', 0.45],
      ];
    }
  } else if (primarySlug === 'back_deltoids' || (primarySlug === 'shoulders' && /rear|reverse.*(fly|delt)|face pull|band pull[- ]apart|bent[- ]over.*(raise|fly)|back flyes|external rotation/i.test(combinedText))) {
    primary = [['deltoidsPosterior', 1.0]];
    secondary = [
      ['neckTraps', 0.5],
      ['lats', 0.25],
    ];
  } else if (
    primarySlug === 'shoulders' &&
    /lateral|side raise|upright.*row|power partials|scaption|deltoid raise/i.test(combinedText)
  ) {
    primary = [['deltoidsLateral', 1.0]];
    secondary = [['neckTraps', 0.5]];
  } else if (
    primarySlug === 'shoulders' &&
    (mechanic === 'compound' ||
      ex.force === 'push' ||
      /overhead|military|shoulder press|arnold|pike push|handstand|bradford|kettlebell.*press|see-saw press|log lift|(standing|seated|dumbbell).*press/i.test(
        combinedText,
      ))
  ) {
    primary = [
      ['deltoidsLateral', 0.8],
      ['pectoralsUpper', 0.2],
    ];
    secondary = [
      ['triceps', 0.65],
      ['neckTraps', 0.35],
    ];
  } else if (primarySlug === 'shoulders') {
    primary = [['deltoidsLateral', 1.0]];
    secondary = [['neckTraps', 0.5]];
  } else if (
    (primarySlug === 'lats' || primarySlug === 'middle_back') &&
    /pull[- ]up|chin[- ]up|pulldown|pullover|chin\b/i.test(combinedText)
  ) {
    const isChinUp = /chin/i.test(combinedText);
    primary = [['lats', 1.0]];
    secondary = [
      ['biceps', isChinUp ? 0.75 : 0.6],
      ['forearms', 0.4],
      ['deltoidsPosterior', 0.3],
    ];
  } else if (primarySlug === 'middle_back' || (primarySlug === 'lats' && /row/i.test(combinedText))) {
    primary = [
      ['lats', 0.65],
      ['neckTraps', 0.35],
    ];
    secondary = [
      ['deltoidsPosterior', 0.55],
      ['biceps', 0.45],
      ['forearms', 0.35],
    ];
  } else if (primarySlug === 'lats') {
    primary = [['lats', 1.0]];
    secondary = [
      ['biceps', 0.6],
      ['forearms', 0.4],
      ['deltoidsPosterior', 0.3],
    ];
  } else if (primarySlug === 'traps') {
    primary = [['neckTraps', 1.0]];
    if (/shrug|farmer/i.test(combinedText)) {
      secondary = [['forearms', 0.5]];
    }
  } else if (primarySlug === 'biceps') {
    if (/hammer|reverse/i.test(combinedText)) {
      primary = [
        ['biceps', 0.65],
        ['forearms', 0.35],
      ];
    } else {
      primary = [['biceps', 1.0]];
    }
    secondary = [['forearms', 0.6]];
  } else if (primarySlug === 'triceps') {
    primary = [['triceps', 1.0]];
    if (/overhead|french|incline/i.test(combinedText)) {
      qualityBias.triceps = 1.15;
      secondary = [['deltoidsPosterior', 0.2]];
    }
  } else if (primarySlug === 'forearms') {
    primary = [['forearms', 1.0]];
    if (/reverse.*curl/i.test(combinedText)) {
      secondary = [['biceps', 0.25]];
    }
  } else if (primarySlug === 'quadriceps') {
    primary = [['quadriceps', 1.0]];
    const isLegExt = /leg extension/i.test(combinedText);
    const isFreeSquat =
      /squat/i.test(combinedText) &&
      (ex.equipment === 'barbell' ||
        ex.equipment === 'dumbbell' ||
        ex.equipment === 'kettlebells' ||
        ex.equipment === 'bodyweight' ||
        ex.equipment === 'body only' ||
        ex.equipment === null);
    if (!isLegExt && mechanic === 'compound') {
      secondary.push(['glutes', 0.65]);
    }
    if (isFreeSquat) {
      secondary.push(['coreObliques', 0.35]);
    }
  } else if (
    primarySlug === 'hamstrings' ||
    (primarySlug === 'lower_back' &&
      /deadlift|rdl|romanian|good morning|hyperextension|swing|clean|snatch|atlas/i.test(
        combinedText,
      ))
  ) {
    primary = [['hamstrings', 1.0]];
    if (/seated.*curl|rdl|romanian|stiff[- ]leg/i.test(combinedText)) {
      qualityBias.hamstrings = 1.12;
    }
    const isHinge = /deadlift|rdl|romanian|good morning|hyperextension|swing/i.test(combinedText);
    if (isHinge) {
      secondary.push(['glutes', 0.65], ['coreObliques', 0.4]);
    }
    if (
      isHinge &&
      (ex.equipment === 'barbell' ||
        /barbell|deadlift|rdl|romanian|good morning/i.test(combinedText))
    ) {
      secondary.push(['neckTraps', 0.4], ['forearms', 0.4]);
    }
  } else if (primarySlug === 'glutes' || primarySlug === 'abductors') {
    primary = [['glutes', 1.0]];
    if (/hip thrust|glute bridge|bridge|thrust/i.test(combinedText)) {
      secondary = [
        ['hamstrings', 0.25],
        ['quadriceps', 0.15],
      ];
    }
  } else if (primarySlug === 'adductors') {
    primary = [
      ['quadriceps', 0.65],
      ['glutes', 0.35],
    ];
    secondary = [['coreObliques', 0.25]];
  } else if (primarySlug === 'calves') {
    primary = [['calves', 1.0]];
    if (/seated/i.test(combinedText)) {
      qualityBias.calves = 0.65;
    } else if (/standing|donkey|leg press/i.test(combinedText)) {
      qualityBias.calves = 1.15;
    }
  } else if (primarySlug === 'abdominals' || primarySlug === 'lower_back') {
    primary = [['coreObliques', 1.0]];
  }

  // Fallback if multiple raw primary muscles exist or primary wasn't matched
  if (primary.length === 0 && rawPrimary.length > 0) {
    const share = 1 / rawPrimary.length;
    for (const slug of rawPrimary) {
      for (const [reg, w] of defaultSlugToRegions(slug)) {
        primary.push([reg, w * share]);
      }
    }
  }

  // Add any declared secondaryMuscles not already covered by the family template
  if (secondary.length === 0 && rawSecondary.length > 0) {
    for (const slug of rawSecondary) {
      for (const [reg, w] of defaultSlugToRegions(slug)) {
        secondary.push([reg, w]);
      }
    }
  } else if (rawSecondary.length > 0) {
    const covered = new Set(secondary.map(([r]) => r));
    for (const slug of rawSecondary) {
      for (const [reg, w] of defaultSlugToRegions(slug)) {
        if (!covered.has(reg) && primary.every(([pr]) => pr !== reg)) {
          secondary.push([reg, w * 0.5]);
        }
      }
    }
  }

  return {
    isCardio: false,
    cardioMode: 'none',
    isStretching: false,
    primary,
    secondary,
    qualityBias,
  };
}

/**
 * Normalizes a Terra Atlas ExerciseRecord (or custom LoggedExerciseEntry) into FreeExerciseRecord
 * so user-authored and bundled exercises flow through the exact same classifier.
 */
export function toFreeExerciseRecord(
  input: FreeExerciseRecord | ExerciseRecord | LoggedExerciseEntry,
): FreeExerciseRecord {
  if ('category' in input && 'instructions' in input) {
    const force =
      input.force === 'push' || input.force === 'pull' || input.force === 'static'
        ? input.force
        : null;
    const mechanic =
      input.mechanic === 'compound' || input.mechanic === 'isolation' ? input.mechanic : null;
    const validCategories = new Set<FreeExerciseRecord['category']>([
      'strength',
      'stretching',
      'plyometrics',
      'cardio',
      'powerlifting',
      'olympic weightlifting',
      'strongman',
    ]);
    const category = validCategories.has(input.category as FreeExerciseRecord['category'])
      ? (input.category as FreeExerciseRecord['category'])
      : 'strength';
    const level =
      input.level === 'beginner' || input.level === 'intermediate' || input.level === 'expert'
        ? input.level
        : 'beginner';
    return {
      id: input.id,
      name: input.name,
      force,
      level,
      mechanic,
      equipment: input.equipment ?? null,
      primaryMuscles: input.primaryMuscles,
      secondaryMuscles: input.secondaryMuscles,
      rawPrimaryMuscles: input.rawPrimaryMuscles,
      rawSecondaryMuscles: input.rawSecondaryMuscles,
      instructions: input.instructions,
      category,
      images: input.images,
    };
  }

  const catalogHit = getExerciseById(input.exerciseId);
  if (catalogHit) {
    return toFreeExerciseRecord(catalogHit);
  }

  return {
    id: input.exerciseId,
    name: input.exerciseName,
    force: null,
    level: 'beginner',
    mechanic: input.secondaryMuscles.length >= 2 ? 'compound' : null,
    equipment: null,
    primaryMuscles: input.primaryMuscles,
    secondaryMuscles: input.secondaryMuscles,
    instructions: [],
    category: 'strength',
    images: [],
  };
}

/**
 * Two-stage deterministic classifier mapping weekly exercise logs to 14-region
 * fractional sets (1.0 primary, 0.5 secondary) + cardio load.
 */
export function buildStimulusMap(logs: LoggedWeeklyExercise[]): ExerciseStimulusMap {
  const weeklyFractionalSets = emptyRegionRecord();
  const biasWeightedSum = emptyRegionRecord();
  const biasWeightTotal = emptyRegionRecord();
  const driverSetMap: Partial<Record<AnatomicalRegionId, Map<string, number>>> = {};

  let totalResistanceSets = 0;
  let cardioMinutesPerWeek = 0;
  let runningMinutes = 0;
  let cyclingMinutes = 0;
  let otherCardioMinutes = 0;

  for (const item of logs) {
    const sets = Math.max(0, item.workingSetsPerWeek);
    const classified = classifySingleExercise(item.exercise);

    if (classified.isCardio) {
      const mins = Math.max(0, item.cardioMinutesPerWeek ?? sets * 5);
      cardioMinutesPerWeek += mins;
      if (classified.cardioMode === 'running') runningMinutes += mins;
      else if (classified.cardioMode === 'cycling') cyclingMinutes += mins;
      else otherCardioMinutes += mins;
      continue;
    }

    if (classified.isStretching || sets <= 0) {
      continue;
    }

    totalResistanceSets += sets;

    const recordRegion = (reg: AnatomicalRegionId, weight: number, setsContribution: number) => {
      weeklyFractionalSets[reg] += setsContribution;
      const bias = classified.qualityBias[reg] ?? 1.0;
      biasWeightedSum[reg] += bias * setsContribution;
      biasWeightTotal[reg] += setsContribution;
      if (!driverSetMap[reg]) driverSetMap[reg] = new Map<string, number>();
      const prev = driverSetMap[reg]!.get(item.exercise.name) ?? 0;
      driverSetMap[reg]!.set(item.exercise.name, prev + weight * sets);
    };

    for (const [reg, w] of classified.primary) {
      if (w <= 0) continue;
      recordRegion(reg, w, sets * w);
    }

    for (const [reg, w] of classified.secondary) {
      if (w <= 0) continue;
      recordRegion(reg, w * 0.5, sets * 0.5 * w);
    }
  }

  const regionalQualityBias: Partial<Record<AnatomicalRegionId, number>> = {};
  const regionExerciseDrivers: Partial<Record<AnatomicalRegionId, string[]>> = {};

  for (const reg of ALL_REGION_IDS) {
    if (biasWeightTotal[reg] > 0) {
      const avgBias = biasWeightedSum[reg] / biasWeightTotal[reg];
      if (Math.abs(avgBias - 1.0) > 0.001) {
        regionalQualityBias[reg] = Math.round(avgBias * 1000) / 1000;
      }
    }
    const drivers = driverSetMap[reg];
    if (drivers && drivers.size > 0) {
      regionExerciseDrivers[reg] = [...drivers.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name]) => name);
    }
  }

  let cardioMode: CardioMode = 'none';
  if (cardioMinutesPerWeek > 0) {
    if (runningMinutes >= cyclingMinutes && runningMinutes >= otherCardioMinutes && runningMinutes > 0) {
      cardioMode = 'running';
    } else if (cyclingMinutes >= runningMinutes && cyclingMinutes >= otherCardioMinutes && cyclingMinutes > 0) {
      cardioMode = 'cycling';
    } else {
      cardioMode = 'other';
    }
  }

  return {
    weeklyFractionalSets,
    regionalQualityBias: Object.keys(regionalQualityBias).length > 0 ? regionalQualityBias : undefined,
    totalResistanceSets,
    cardioMinutesPerWeek,
    cardioMode,
    regionExerciseDrivers,
  };
}

/**
 * Converts a cold-start TrainingJourneyPlan into weekly exercise volume so users
 * with 0 logged workouts get an authentic split-driven projection immediately.
 */
export function projectSplitToWeeklyExercises(
  journey: TrainingJourneyPlan,
  domainModality: DomainModality,
): { exercises: LoggedWeeklyExercise[]; cardioMinutesPerWeek: number; cardioMode: CardioMode } {
  const byId = new Map<string, LoggedWeeklyExercise>();
  for (const day of journey.days) {
    for (const item of day.exercises) {
      const existing = byId.get(item.exercise.id);
      if (existing) {
        existing.workingSetsPerWeek += item.sets;
      } else {
        byId.set(item.exercise.id, {
          exercise: toFreeExerciseRecord(item.exercise),
          workingSetsPerWeek: item.sets,
          averageRpe: 8.0,
        });
      }
    }
  }

  let cardioMinutesPerWeek = 0;
  let cardioMode: CardioMode = 'none';
  if (domainModality === 'cardio') {
    cardioMinutesPerWeek = Math.max(120, journey.days.length * 40);
    cardioMode = 'running';
  } else if (domainModality === 'hybrid') {
    cardioMinutesPerWeek = 60;
    cardioMode = 'cycling';
  }

  return {
    exercises: [...byId.values()],
    cardioMinutesPerWeek,
    cardioMode,
  };
}

/**
 * Extracts weekly fractional sets, cardio minutes, average RPE, and adherence ratio
 * from Terra Atlas daily logs (normalizing multi-week logs over the last 14 days).
 */
export function summarizeDailyLogsForPhysique(
  logs: DailyLogEntry[],
  referenceDateIso = new Date().toISOString().slice(0, 10),
): {
  weeklyExercises: LoggedWeeklyExercise[];
  cardioMinutesPerWeek: number;
  cardioMode: CardioMode;
  averageRpe: number;
  adherenceRatio: number;
  hasWorkoutData: boolean;
} {
  const refMs = new Date(`${referenceDateIso}T12:00:00Z`).getTime();
  const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
  const recentLogs = logs.filter((l) => {
    const ms = new Date(`${l.dateIso}T12:00:00Z`).getTime();
    return Number.isFinite(ms) && refMs - ms >= 0 && refMs - ms <= fourteenDaysMs;
  });

  if (recentLogs.length === 0) {
    return {
      weeklyExercises: [],
      cardioMinutesPerWeek: 0,
      cardioMode: 'none',
      averageRpe: 8.0,
      adherenceRatio: 0.85,
      hasWorkoutData: false,
    };
  }

  // Span in weeks [1.0 .. 2.0] so 7-day logs stay 1x and 14-day logs normalize cleanly
  const timestamps = recentLogs.map((l) => new Date(`${l.dateIso}T12:00:00Z`).getTime());
  const oldestMs = Math.min(...timestamps);
  const spanDays = Math.max(7, Math.round((refMs - oldestMs) / (1000 * 60 * 60 * 24)) + 1);
  const weekScale = spanDays / 7;

  const byId = new Map<string, { exercise: FreeExerciseRecord; sets: number; rpeSum: number; rpeCount: number }>();
  let totalCardioMins = 0;
  let runningMins = 0;
  let cyclingMins = 0;
  let otherCardioMins = 0;
  let rpeSum = 0;
  let rpeCount = 0;

  for (const log of recentLogs) {
    if (log.cardio && log.cardio.durationMinutes > 0) {
      totalCardioMins += log.cardio.durationMinutes;
      const mode = detectCardioMode(log.cardio.modality);
      if (mode === 'running') runningMins += log.cardio.durationMinutes;
      else if (mode === 'cycling') cyclingMins += log.cardio.durationMinutes;
      else otherCardioMins += log.cardio.durationMinutes;
    }

    for (const exEntry of log.exercises) {
      if (exEntry.sets.length === 0) continue;
      const freeEx = toFreeExerciseRecord(exEntry);
      if (freeEx.category === 'cardio') {
        const mins = exEntry.sets.length * 10;
        totalCardioMins += mins;
        const mode = detectCardioMode(freeEx.name);
        if (mode === 'running') runningMins += mins;
        else if (mode === 'cycling') cyclingMins += mins;
        else otherCardioMins += mins;
        continue;
      }

      const curr = byId.get(freeEx.id) ?? {
        exercise: freeEx,
        sets: 0,
        rpeSum: 0,
        rpeCount: 0,
      };
      curr.sets += exEntry.sets.length;
      for (const s of exEntry.sets) {
        if (typeof s.rpe === 'number' && Number.isFinite(s.rpe)) {
          curr.rpeSum += s.rpe;
          curr.rpeCount += 1;
          rpeSum += s.rpe;
          rpeCount += 1;
        }
      }
      byId.set(freeEx.id, curr);
    }
  }

  const adherenceRatio = Math.max(
    0,
    Math.min(
      1,
      recentLogs.reduce((sum, l) => sum + l.dietAdherencePct, 0) / recentLogs.length / 100,
    ),
  );

  const weeklyExercises: LoggedWeeklyExercise[] = [...byId.values()].map((item) => ({
    exercise: item.exercise,
    workingSetsPerWeek: item.sets / weekScale,
    averageRpe: item.rpeCount > 0 ? item.rpeSum / item.rpeCount : undefined,
  }));

  const cardioMinutesPerWeek = totalCardioMins / weekScale;
  let cardioMode: CardioMode = 'none';
  if (cardioMinutesPerWeek > 0) {
    if (runningMins >= cyclingMins && runningMins >= otherCardioMins && runningMins > 0) {
      cardioMode = 'running';
    } else if (cyclingMins >= runningMins && cyclingMins >= otherCardioMins && cyclingMins > 0) {
      cardioMode = 'cycling';
    } else {
      cardioMode = 'other';
    }
  }

  return {
    weeklyExercises,
    cardioMinutesPerWeek,
    cardioMode,
    averageRpe: rpeCount > 0 ? rpeSum / rpeCount : 8.0,
    adherenceRatio,
    hasWorkoutData: weeklyExercises.length > 0 || cardioMinutesPerWeek > 0,
  };
}
