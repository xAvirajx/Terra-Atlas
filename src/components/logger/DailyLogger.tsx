import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Check, Download, Play, Plus, Trash2, Upload } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';
import { filterExercisesForUser, getExerciseById } from '../../core/exercises/exerciseCatalog';
import { formatWeight, parseWeightToKg } from '../../core/units/units';
import {
  formatNumericDraft,
  parseAndValidateNumericDraft,
  type NumericFieldSpec,
} from '../../core/units/numericValidation';
import { exportAtlasJson, importAtlasJson } from '../../core/storage/db';
import { computeConsistencyAndMilestones } from '../../core/physiology/milestones';
import type { DailyLogEntry, LoggedExerciseEntry } from '../../core/types/domain';
import { MUSCLE_KNOWLEDGE } from '../../core/anatomy/muscleKnowledge';
import { NumericField } from '../common/NumericField';

const SLEEP_SPEC: NumericFieldSpec = {
  kind: 'decimal',
  min: 2,
  max: 14,
  required: true,
  label: 'sleep',
  unit: 'hours',
};

const SETS_SPEC: NumericFieldSpec = {
  kind: 'integer',
  min: 1,
  max: 12,
  required: true,
  label: 'sets',
};

const REPS_SPEC: NumericFieldSpec = {
  kind: 'integer',
  min: 1,
  max: 100,
  required: true,
  label: 'reps',
};

const CARDIO_MINS_SPEC: NumericFieldSpec = {
  kind: 'integer',
  min: 0,
  max: 240,
  required: false,
  label: 'cardio duration',
  unit: 'min',
};

export const DailyLogger: React.FC = () => {
  const {
    profile,
    logs,
    trainingJourney,
    muscleStimulus,
    addOrUpdateDailyLog,
    replaceAllData,
  } = useAtlas();

  const todayIso = new Date().toISOString().slice(0, 10);
  const [dateIso, setDateIso] = useState(todayIso);

  const existingForDate = useMemo(
    () => logs.find((l) => l.dateIso === dateIso),
    [logs, dateIso],
  );

  const unitLabel = profile.unitPreference === 'imperial' ? 'lb' : 'kg';

  const weightSpec: NumericFieldSpec = useMemo(
    () =>
      profile.unitPreference === 'imperial'
        ? { kind: 'decimal', min: 66, max: 551, required: false, label: 'morning weight', unit: 'lb' }
        : { kind: 'decimal', min: 30, max: 250, required: false, label: 'morning weight', unit: 'kg' },
    [profile.unitPreference],
  );

  const loadSpec: NumericFieldSpec = useMemo(
    () => ({
      kind: 'decimal',
      min: 0,
      max: profile.unitPreference === 'imperial' ? 1100 : 500,
      required: true,
      label: 'load',
      unit: unitLabel,
    }),
    [profile.unitPreference, unitLabel],
  );

  const [weightDraft, setWeightDraft] = useState<string>(() =>
    formatNumericDraft(
      formatWeight(existingForDate?.weightKg ?? profile.weightKg, profile.unitPreference).value,
      1,
    ),
  );
  const [sleepDraft, setSleepDraft] = useState<string>(() =>
    formatNumericDraft(existingForDate?.sleepHours ?? 7.5, 1),
  );
  const [cardioMinsDraft, setCardioMinsDraft] = useState<string>(() =>
    existingForDate?.cardio?.durationMinutes
      ? formatNumericDraft(existingForDate.cardio.durationMinutes, 0)
      : '',
  );
  const [setsDraft, setSetsDraft] = useState<string>('3');
  const [repsDraft, setRepsDraft] = useState<string>('10');
  const [loadDraft, setLoadDraft] = useState<string>('20');

  const [dietAdherencePct, setDietAdherencePct] = useState<number>(
    existingForDate?.dietAdherencePct ?? 85,
  );
  const [hydrationMet, setHydrationMet] = useState<boolean>(
    existingForDate?.hydrationMet ?? true,
  );
  const [hunger, setHunger] = useState<number>(existingForDate?.hunger ?? 3);
  const [energy, setEnergy] = useState<number>(existingForDate?.energy ?? 4);
  const [soreness, setSoreness] = useState<number>(existingForDate?.soreness ?? 2);
  const [cardioModality, setCardioModality] = useState<string>(
    existingForDate?.cardio?.modality ?? '',
  );

  const [exercises, setExercises] = useState<LoggedExerciseEntry[]>(
    existingForDate?.exercises ?? [],
  );
  const [selectedExId, setSelectedExId] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [errors, setErrors] = useState<{
    weight?: string | null;
    sleep?: string | null;
    sets?: string | null;
    reps?: string | null;
    load?: string | null;
    cardioMins?: string | null;
  }>({});

  const weightRef = useRef<HTMLInputElement>(null);
  const sleepRef = useRef<HTMLInputElement>(null);
  const setsRef = useRef<HTMLInputElement>(null);
  const repsRef = useRef<HTMLInputElement>(null);
  const loadRef = useRef<HTMLInputElement>(null);
  const cardioMinsRef = useRef<HTMLInputElement>(null);

  const compatibleExercises = useMemo(() => {
    return filterExercisesForUser(null, profile.modality, profile.equipment).slice(0, 120);
  }, [profile.modality, profile.equipment]);

  const consistency = useMemo(
    () => computeConsistencyAndMilestones(logs, todayIso),
    [logs, todayIso],
  );

  const handleDateChange = (nextDate: string) => {
    setDateIso(nextDate);
    const match = logs.find((l) => l.dateIso === nextDate);
    setWeightDraft(
      formatNumericDraft(
        formatWeight(match?.weightKg ?? profile.weightKg, profile.unitPreference).value,
        1,
      ),
    );
    setDietAdherencePct(match?.dietAdherencePct ?? 85);
    setHydrationMet(match?.hydrationMet ?? true);
    setHunger(match?.hunger ?? 3);
    setEnergy(match?.energy ?? 4);
    setSoreness(match?.soreness ?? 2);
    setSleepDraft(formatNumericDraft(match?.sleepHours ?? 7.5, 1));
    setCardioModality(match?.cardio?.modality ?? '');
    setCardioMinsDraft(
      match?.cardio?.durationMinutes ? formatNumericDraft(match.cardio.durationMinutes, 0) : '',
    );
    setExercises(match?.exercises ?? []);
    setErrors({});
  };

  const handleAddExercise = () => {
    const setsRes = parseAndValidateNumericDraft(setsDraft, SETS_SPEC);
    const repsRes = parseAndValidateNumericDraft(repsDraft, REPS_SPEC);
    const id = selectedExId || compatibleExercises[0]?.id;
    const ex = getExerciseById(id);
    if (!ex) return;

    const loadRes =
      ex.equipment === 'bodyweight'
        ? { valid: true, value: 0, error: null }
        : parseAndValidateNumericDraft(loadDraft, loadSpec);

    const nextErrors = {
      ...errors,
      sets: setsRes.valid ? null : setsRes.error,
      reps: repsRes.valid ? null : repsRes.error,
      load: loadRes.valid ? null : loadRes.error,
    };
    setErrors(nextErrors);

    if (!setsRes.valid || setsRes.value === undefined) {
      setsRef.current?.focus();
      return;
    }
    if (!repsRes.valid || repsRes.value === undefined) {
      repsRef.current?.focus();
      return;
    }
    if (!loadRes.valid || loadRes.value === undefined) {
      loadRef.current?.focus();
      return;
    }

    const loadKg =
      ex.equipment === 'bodyweight'
        ? 0
        : Math.round(parseWeightToKg(loadRes.value, profile.unitPreference) * 10) / 10;

    const sets = Array.from({ length: setsRes.value }, () => ({
      reps: repsRes.value!,
      weightKg: loadKg,
      rpe: 8,
    }));

    setExercises((prev) => [
      ...prev,
      {
        exerciseId: ex.id,
        exerciseName: ex.name,
        primaryMuscles: ex.primaryMuscles,
        secondaryMuscles: ex.secondaryMuscles,
        sets,
      },
    ]);
  };

  const handleLoadSplitDay = (dayIdx: number) => {
    const day = trainingJourney.days.find((d) => d.dayIndex === dayIdx);
    if (!day) return;
    const prefilled: LoggedExerciseEntry[] = day.exercises.map((item) => ({
      exerciseId: item.exercise.id,
      exerciseName: item.exercise.name,
      primaryMuscles: item.exercise.primaryMuscles,
      secondaryMuscles: item.exercise.secondaryMuscles,
      sets: Array.from({ length: item.sets }, () => ({
        reps: 10,
        weightKg: item.exercise.equipment === 'bodyweight' ? 0 : 20,
        rpe: 8,
      })),
    }));
    setExercises(prefilled);
  };

  const handleSaveLog = async (e: React.FormEvent) => {
    e.preventDefault();

    const weightRes = parseAndValidateNumericDraft(weightDraft, weightSpec);
    const sleepRes = parseAndValidateNumericDraft(sleepDraft, SLEEP_SPEC);
    const cardioRes = parseAndValidateNumericDraft(cardioMinsDraft, CARDIO_MINS_SPEC);

    setErrors((prev) => ({
      ...prev,
      weight: weightRes.valid ? null : weightRes.error,
      sleep: sleepRes.valid ? null : sleepRes.error,
      cardioMins: cardioRes.valid ? null : cardioRes.error,
    }));

    if (!weightRes.valid) {
      weightRef.current?.focus();
      return;
    }
    if (!sleepRes.valid || sleepRes.value === undefined) {
      sleepRef.current?.focus();
      return;
    }
    if (!cardioRes.valid) {
      cardioMinsRef.current?.focus();
      return;
    }

    const cardioDuration = cardioRes.value ?? 0;

    const entry: DailyLogEntry = {
      id: `log-${dateIso}`,
      dateIso,
      weightKg:
        weightRes.value !== undefined
          ? Math.round(parseWeightToKg(weightRes.value, profile.unitPreference) * 10) / 10
          : undefined,
      exercises,
      cardio:
        cardioDuration > 0
          ? {
              modality: cardioModality || 'Zone-2 Walk / Run / Cycle',
              durationMinutes: cardioDuration,
              effortRpe: 7,
            }
          : undefined,
      dietAdherencePct,
      hydrationMet,
      hunger,
      energy,
      soreness,
      sleepHours: sleepRes.value,
    };
    await addOrUpdateDailyLog(entry);
    setSavedNotice('Daily log saved. Anatomy recovery heatmap updated.');
    window.setTimeout(() => setSavedNotice(null), 2800);
  };

  const handleExport = async () => {
    const json = await exportAtlasJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `terra-atlas-backup-${todayIso}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const imported = await importAtlasJson(text);
    await replaceAllData(imported.profile, imported.logs);
    setSavedNotice('Backup imported cleanly.');
  };

  const activeMuscles = Object.values(muscleStimulus)
    .filter((m) => m.weeklySets > 0)
    .sort((a, b) => b.weeklySets - a.weeklySets);

  const cellColor = (intensity: 0 | 1 | 2 | 3) => {
    if (intensity === 3) return 'bg-[var(--accent-rust)] border-[var(--accent-rust)]';
    if (intensity === 2) return 'bg-[var(--accent-green)] border-[var(--accent-green)]';
    if (intensity === 1) return 'bg-[var(--accent-ochre)]/65 border-[var(--accent-ochre)]';
    return 'bg-[var(--bg-surface)] border-[var(--border-hairline)]';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--ink-primary)] md:text-4xl">
            Daily Training & Bio-Feedback Log
          </h1>
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            Logged sessions immediately update your Anatomy Recovery Heatmap, weekly physiology digest, and physique projection.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/workout"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-rust)] px-3.5 py-2 text-xs font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)]"
          >
            <Play className="h-3.5 w-3.5" />
            Live Session Runner
          </Link>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--border-strong)]">
            <Upload className="h-3.5 w-3.5" />
            Import JSON
            <input type="file" accept="application/json" onChange={handleImport} className="sr-only" />
          </label>
        </div>
      </div>

      {/* 12-Week Consistency Heatmap & Milestone Stamps */}
      <section className="grid gap-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
              12-Week Consistency Grid
            </h2>
            <span className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
              {consistency.currentStreakDays}d active streak · {consistency.totalSessions} sessions ·{' '}
              {consistency.totalVolumeKg.toLocaleString()} kg moved
            </span>
          </div>
          <div
            className="mt-3 grid grid-flow-col grid-rows-7 gap-1.5 overflow-x-auto pb-1"
            role="img"
            aria-label="12-week training consistency heatmap"
          >
            {consistency.cells.map((cell) => (
              <div
                key={cell.dateIso}
                title={`${cell.dateIso}: ${cell.setsCount} sets${cell.hasCardio ? ' + cardio' : ''}`}
                className={`h-3.5 w-3.5 rounded-[3px] border ${cellColor(cell.intensity)}`}
              />
            ))}
          </div>
          <div className="mt-2 flex items-center gap-3 text-[11px] text-[var(--ink-muted)]">
            <span>Less</span>
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]" />
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[var(--accent-ochre)]/65" />
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[var(--accent-green)]" />
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[var(--accent-rust)]" />
            <span>High Stimulus</span>
          </div>
        </div>

        <div className="border-t border-[var(--border-hairline)] pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
            Milestone Stamps
          </h3>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            {consistency.milestones.map((ms) => (
              <div
                key={ms.id}
                className={`rounded-lg border p-2.5 ${
                  ms.earned
                    ? 'border-[var(--accent-green)] bg-[var(--accent-green-soft)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] opacity-70'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Award
                    className={`h-3.5 w-3.5 shrink-0 ${
                      ms.earned ? 'text-[var(--accent-green)]' : 'text-[var(--ink-muted)]'
                    }`}
                  />
                  <span className="text-xs font-semibold text-[var(--ink-primary)]">{ms.title}</span>
                </div>
                <span className="mt-0.5 block text-[11px] text-[var(--ink-secondary)]">
                  {ms.subtitle}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-12">
        <form
          noValidate
          data-tour-id="daily-log-form"
          onSubmit={handleSaveLog}
          className="space-y-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 lg:col-span-8"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="log-date" className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Log date
              </label>
              <input
                id="log-date"
                type="date"
                value={dateIso}
                onChange={(e) => handleDateChange(e.target.value)}
                className="font-mono-tabular mt-1.5 min-h-[48px] w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-base text-[var(--ink-primary)] sm:min-h-[42px] sm:text-sm"
              />
            </div>

            <NumericField
              ref={weightRef}
              id="log-weight"
              label={`Morning weight (${unitLabel})`}
              kind="decimal"
              enterKeyHint="next"
              labelClassName="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
              value={weightDraft}
              error={errors.weight}
              onChange={(raw) => {
                setWeightDraft(raw);
                if (errors.weight && parseAndValidateNumericDraft(raw, weightSpec).valid) {
                  setErrors((prev) => ({ ...prev, weight: null }));
                }
              }}
              onBlur={() => {
                const res = parseAndValidateNumericDraft(weightDraft, weightSpec);
                setErrors((prev) => ({ ...prev, weight: res.valid ? null : res.error }));
              }}
            />

            <NumericField
              ref={sleepRef}
              id="log-sleep"
              label="Sleep (hours)"
              kind="decimal"
              required
              enterKeyHint="next"
              labelClassName="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
              value={sleepDraft}
              error={errors.sleep}
              onChange={(raw) => {
                setSleepDraft(raw);
                if (errors.sleep && parseAndValidateNumericDraft(raw, SLEEP_SPEC).valid) {
                  setErrors((prev) => ({ ...prev, sleep: null }));
                }
              }}
              onBlur={() => {
                const res = parseAndValidateNumericDraft(sleepDraft, SLEEP_SPEC);
                setErrors((prev) => ({ ...prev, sleep: res.valid ? null : res.error }));
              }}
            />
          </div>

          {/* Prefill from Split Day */}
          <div className="space-y-2 border-t border-[var(--border-hairline)] pt-5">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Prefill from your curated split
            </span>
            <div className="flex flex-wrap gap-2">
              {trainingJourney.days.map((d) => (
                <button
                  key={d.dayIndex}
                  type="button"
                  onClick={() => handleLoadSplitDay(d.dayIndex)}
                  className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent-rust)]"
                >
                  Day {d.dayIndex}: {d.title.split('(')[0].trim()}
                </button>
              ))}
            </div>
          </div>

          {/* Add Single Exercise */}
          <div className="grid gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label htmlFor="log-exercise-select" className="block text-xs font-medium text-[var(--ink-secondary)]">
                Add exercise
              </label>
              <select
                id="log-exercise-select"
                value={selectedExId || compatibleExercises[0]?.id || ''}
                onChange={(e) => setSelectedExId(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-base text-[var(--ink-primary)] sm:min-h-[38px] sm:text-sm"
              >
                {compatibleExercises.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name} ({ex.equipment})
                  </option>
                ))}
              </select>
            </div>
            <NumericField
              ref={setsRef}
              id="log-sets"
              label="Sets"
              kind="integer"
              compact
              required
              enterKeyHint="next"
              containerClassName="sm:col-span-2"
              labelClassName="block text-xs font-medium text-[var(--ink-secondary)]"
              inputClassName="mt-1 !rounded-lg"
              value={setsDraft}
              error={errors.sets}
              onChange={(raw) => {
                setSetsDraft(raw);
                if (errors.sets && parseAndValidateNumericDraft(raw, SETS_SPEC).valid) {
                  setErrors((prev) => ({ ...prev, sets: null }));
                }
              }}
              onBlur={() => {
                const res = parseAndValidateNumericDraft(setsDraft, SETS_SPEC);
                setErrors((prev) => ({ ...prev, sets: res.valid ? null : res.error }));
              }}
            />
            <NumericField
              ref={repsRef}
              id="log-reps"
              label="Reps"
              kind="integer"
              compact
              required
              enterKeyHint="next"
              containerClassName="sm:col-span-2"
              labelClassName="block text-xs font-medium text-[var(--ink-secondary)]"
              inputClassName="mt-1 !rounded-lg"
              value={repsDraft}
              error={errors.reps}
              onChange={(raw) => {
                setRepsDraft(raw);
                if (errors.reps && parseAndValidateNumericDraft(raw, REPS_SPEC).valid) {
                  setErrors((prev) => ({ ...prev, reps: null }));
                }
              }}
              onBlur={() => {
                const res = parseAndValidateNumericDraft(repsDraft, REPS_SPEC);
                setErrors((prev) => ({ ...prev, reps: res.valid ? null : res.error }));
              }}
            />
            <NumericField
              ref={loadRef}
              id="log-load"
              label={`Load (${unitLabel})`}
              kind="decimal"
              compact
              required
              enterKeyHint="done"
              containerClassName="sm:col-span-2"
              labelClassName="block text-xs font-medium text-[var(--ink-secondary)]"
              inputClassName="mt-1 !rounded-lg"
              value={loadDraft}
              error={errors.load}
              onChange={(raw) => {
                setLoadDraft(raw);
                if (errors.load && parseAndValidateNumericDraft(raw, loadSpec).valid) {
                  setErrors((prev) => ({ ...prev, load: null }));
                }
              }}
              onBlur={() => {
                const res = parseAndValidateNumericDraft(loadDraft, loadSpec);
                setErrors((prev) => ({ ...prev, load: res.valid ? null : res.error }));
              }}
            />
            <div className="flex items-end sm:col-span-1">
              <button
                type="button"
                onClick={handleAddExercise}
                aria-label="Add exercise to log"
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[var(--accent-rust)] text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)] sm:min-h-[38px]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Logged Exercises List */}
          {exercises.length > 0 && (
            <ul className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
              {exercises.map((ex, idx) => (
                <li key={`${ex.exerciseId}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">{ex.exerciseName}</p>
                    <p className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
                      {ex.sets.length} sets x {ex.sets[0]?.reps ?? 10} reps @{' '}
                      {ex.sets[0]?.weightKg
                        ? formatWeight(ex.sets[0].weightKg, profile.unitPreference).label
                        : 'Bodyweight'}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${ex.exerciseName}`}
                    onClick={() => setExercises((prev) => prev.filter((_, i) => i !== idx))}
                    className="rounded-md p-1.5 text-[var(--ink-muted)] hover:text-[var(--accent-rust)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Cardio + Bio-Feedback Sliders */}
          <div className="grid gap-4 border-t border-[var(--border-hairline)] pt-5 sm:grid-cols-2">
            <div>
              <label htmlFor="log-cardio-type" className="block text-xs font-medium text-[var(--ink-secondary)]">
                Cardio / conditioning modality
              </label>
              <input
                id="log-cardio-type"
                type="text"
                value={cardioModality}
                onChange={(e) => setCardioModality(e.target.value)}
                placeholder="Brisk walk, Zone-2 cycling, run"
                className="mt-1 min-h-[48px] w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-base text-[var(--ink-primary)] sm:min-h-[42px] sm:text-sm"
              />
            </div>
            <NumericField
              ref={cardioMinsRef}
              id="log-cardio-mins"
              label="Cardio duration (minutes)"
              kind="integer"
              enterKeyHint="done"
              labelClassName="block text-xs font-medium text-[var(--ink-secondary)]"
              inputClassName="!mt-1"
              value={cardioMinsDraft}
              error={errors.cardioMins}
              onChange={(raw) => {
                setCardioMinsDraft(raw);
                if (errors.cardioMins && parseAndValidateNumericDraft(raw, CARDIO_MINS_SPEC).valid) {
                  setErrors((prev) => ({ ...prev, cardioMins: null }));
                }
              }}
              onBlur={() => {
                const res = parseAndValidateNumericDraft(cardioMinsDraft, CARDIO_MINS_SPEC);
                setErrors((prev) => ({ ...prev, cardioMins: res.valid ? null : res.error }));
              }}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="log-adherence" className="flex justify-between text-xs font-medium text-[var(--ink-primary)]">
                <span>Diet adherence</span>
                <span className="font-mono-tabular">{dietAdherencePct}%</span>
              </label>
              <input
                id="log-adherence"
                type="range"
                min={0}
                max={100}
                step={5}
                value={dietAdherencePct}
                onChange={(e) => setDietAdherencePct(Number(e.target.value))}
                className="mt-1.5 w-full accent-[var(--accent-green)]"
              />
            </div>

            <div>
              <label htmlFor="log-hunger" className="flex justify-between text-xs font-medium text-[var(--ink-primary)]">
                <span>Hunger level (1 low to 5 intense)</span>
                <span className="font-mono-tabular">{hunger} / 5</span>
              </label>
              <input
                id="log-hunger"
                type="range"
                min={1}
                max={5}
                step={1}
                value={hunger}
                onChange={(e) => setHunger(Number(e.target.value))}
                className="mt-1.5 w-full accent-[var(--accent-ochre)]"
              />
            </div>

            <div>
              <label htmlFor="log-energy" className="flex justify-between text-xs font-medium text-[var(--ink-primary)]">
                <span>Energy & readiness</span>
                <span className="font-mono-tabular">{energy} / 5</span>
              </label>
              <input
                id="log-energy"
                type="range"
                min={1}
                max={5}
                step={1}
                value={energy}
                onChange={(e) => setEnergy(Number(e.target.value))}
                className="mt-1.5 w-full accent-[var(--accent-green)]"
              />
            </div>

            <div>
              <label htmlFor="log-soreness" className="flex justify-between text-xs font-medium text-[var(--ink-primary)]">
                <span>Muscle soreness</span>
                <span className="font-mono-tabular">{soreness} / 5</span>
              </label>
              <input
                id="log-soreness"
                type="range"
                min={1}
                max={5}
                step={1}
                value={soreness}
                onChange={(e) => setSoreness(Number(e.target.value))}
                className="mt-1.5 w-full accent-[var(--accent-rust)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-5">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-primary)]">
              <input
                type="checkbox"
                checked={hydrationMet}
                onChange={(e) => setHydrationMet(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent-green)]"
              />
              <span>Daily hydration target met</span>
            </label>

            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent-rust)] px-5 py-2.5 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)]"
            >
              <Check className="h-4 w-4" />
              Save Daily Log
            </button>
          </div>

          {savedNotice && (
            <p role="status" className="rounded-lg border border-[var(--accent-green)] bg-[var(--accent-green-soft)] px-4 py-2.5 text-sm font-medium text-[var(--accent-green)]">
              {savedNotice}
            </p>
          )}
        </form>

        {/* Weekly Volume & History Rail */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
              7-Day Muscle Stimulus
            </h2>
            {activeMuscles.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                No sets logged in the past 7 days yet. Save a workout or quick-log from the Anatomy Explorer.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--border-hairline)]">
                {activeMuscles.map((m) => (
                  <li key={m.muscleId} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="text-[var(--ink-primary)]">
                      {MUSCLE_KNOWLEDGE[m.muscleId]?.name ?? m.muscleId}
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-rust)]">
                      {m.weeklySets} sets · {m.state.replace('_', ' ')}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
              Recent Entries ({logs.length})
            </h2>
            {logs.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                Logged dates will appear here for quick review.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--border-hairline)]">
                {logs.slice(0, 8).map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between py-2.5 text-xs">
                    <div>
                      <span className="font-mono-tabular block font-semibold text-[var(--ink-primary)]">
                        {entry.dateIso}
                      </span>
                      <span className="text-[var(--ink-secondary)]">
                        {entry.exercises.length} exercises · {entry.dietAdherencePct}% diet
                      </span>
                    </div>
                    {entry.weightKg && (
                      <span className="font-mono-tabular text-[var(--ink-primary)]">
                        {formatWeight(entry.weightKg, profile.unitPreference).label}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
