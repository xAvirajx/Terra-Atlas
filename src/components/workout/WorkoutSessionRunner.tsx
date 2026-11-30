import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Award, Check, Pause, Play, RotateCcw, Timer, Volume2, VolumeX } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';
import {
  buildExerciseHistoryMap,
  getSuggestedTargetForExercise,
  isSetNewPr,
} from '../../core/training/prTracker';
import { formatWeight, parseWeightToKg } from '../../core/units/units';
import {
  formatNumericDraft,
  parseAndValidateNumericDraft,
  type NumericFieldSpec,
} from '../../core/units/numericValidation';
import type { DailyLogEntry, LoggedExerciseEntry, LoggedSet } from '../../core/types/domain';
import { NumericField } from '../common/NumericField';

interface EditableSetState {
  reps: number;
  repsDraft: string;
  repsError: string | null;
  loadDisplay: number;
  loadDraft: string;
  loadError: string | null;
  done: boolean;
  isPr: boolean;
}

interface SessionExerciseState {
  exerciseId: string;
  exerciseName: string;
  equipment: string;
  repRange: string;
  restSeconds: number;
  primaryMuscles: LoggedExerciseEntry['primaryMuscles'];
  secondaryMuscles: LoggedExerciseEntry['secondaryMuscles'];
  lastCue: string;
  sets: EditableSetState[];
}

const SET_REPS_SPEC: NumericFieldSpec = {
  kind: 'integer',
  min: 1,
  max: 100,
  required: true,
  label: 'reps',
};

function playGentleChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.56);
  } catch {
    // Web Audio API blocked or unavailable
  }
}

export const WorkoutSessionRunner: React.FC = () => {
  const { profile, logs, trainingJourney, addOrUpdateDailyLog } = useAtlas();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const requestedDay = Number(searchParams.get('day')) || 1;
  const activeDay =
    trainingJourney.days.find((d) => d.dayIndex === requestedDay) ?? trainingJourney.days[0];

  const historyMap = useMemo(() => buildExerciseHistoryMap(logs), [logs]);
  const unitLabel = profile.unitPreference === 'imperial' ? 'lb' : 'kg';

  const setLoadSpec: NumericFieldSpec = useMemo(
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

  const [sessionExercises, setSessionExercises] = useState<SessionExerciseState[]>(() => {
    if (!activeDay) return [];
    return activeDay.exercises.map((item) => {
      const isBw = item.exercise.equipment === 'bodyweight';
      const suggested = getSuggestedTargetForExercise(item.exercise.id, historyMap, item.sets, isBw);
      const prev = historyMap[item.exercise.id];
      const lastCue = prev
        ? `Last: ${prev.lastSets.length}x${prev.lastSets[0]?.reps ?? 10} @ ${
            prev.bestWeightKg > 0
              ? formatWeight(prev.bestWeightKg, profile.unitPreference).label
              : 'BW'
          }`
        : `Target: ${item.sets} x ${item.repRange}`;

      return {
        exerciseId: item.exercise.id,
        exerciseName: item.exercise.name,
        equipment: item.exercise.equipment,
        repRange: item.repRange,
        restSeconds: item.restSeconds,
        primaryMuscles: item.exercise.primaryMuscles,
        secondaryMuscles: item.exercise.secondaryMuscles,
        lastCue,
        sets: suggested.map((s) => {
          const loadVal = isBw ? 0 : formatWeight(s.weightKg, profile.unitPreference).value;
          return {
            reps: s.reps,
            repsDraft: formatNumericDraft(s.reps, 0),
            repsError: null,
            loadDisplay: loadVal,
            loadDraft: formatNumericDraft(loadVal, 1),
            loadError: null,
            done: false,
            isPr: false,
          };
        }),
      };
    });
  });

  const inputRefs = useRef<Map<string, HTMLInputElement>>(new Map());

  const registerInputRef = (key: string) => (el: HTMLInputElement | null) => {
    if (el) inputRefs.current.set(key, el);
    else inputRefs.current.delete(key);
  };

  // Built-in Rest Timer state
  const [restRemaining, setRestRemaining] = useState<number>(0);
  const [restPreset, setRestPreset] = useState<number>(90);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  useEffect(() => {
    if (!timerRunning || restRemaining <= 0) return;
    const id = window.setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (soundRef.current) playGentleChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, restRemaining]);

  const startRestTimer = (seconds: number) => {
    setRestPreset(seconds);
    setRestRemaining(seconds);
    setTimerRunning(true);
  };

  const handleDraftChange = (
    exIdx: number,
    setIdx: number,
    field: 'reps' | 'load',
    raw: string,
  ) => {
    setSessionExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s, j) => {
            if (j !== setIdx) return s;
            if (field === 'reps') {
              const res = parseAndValidateNumericDraft(raw, SET_REPS_SPEC);
              return {
                ...s,
                repsDraft: raw,
                reps: res.valid && res.value !== undefined ? res.value : s.reps,
                repsError: s.repsError && res.valid ? null : s.repsError,
              };
            }
            const res = parseAndValidateNumericDraft(raw, setLoadSpec);
            return {
              ...s,
              loadDraft: raw,
              loadDisplay: res.valid && res.value !== undefined ? res.value : s.loadDisplay,
              loadError: s.loadError && res.valid ? null : s.loadError,
            };
          }),
        };
      }),
    );
  };

  const handleFieldBlur = (exIdx: number, setIdx: number, field: 'reps' | 'load') => {
    setSessionExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s, j) => {
            if (j !== setIdx) return s;
            if (field === 'reps') {
              const res = parseAndValidateNumericDraft(s.repsDraft, SET_REPS_SPEC);
              return {
                ...s,
                reps: res.valid && res.value !== undefined ? res.value : s.reps,
                repsError: res.valid ? null : res.error,
              };
            }
            if (ex.equipment === 'bodyweight') {
              return { ...s, loadError: null };
            }
            const res = parseAndValidateNumericDraft(s.loadDraft, setLoadSpec);
            return {
              ...s,
              loadDisplay: res.valid && res.value !== undefined ? res.value : s.loadDisplay,
              loadError: res.valid ? null : res.error,
            };
          }),
        };
      }),
    );
  };

  const toggleSetDone = (exIdx: number, setIdx: number) => {
    const targetEx = sessionExercises[exIdx];
    const targetSet = targetEx?.sets[setIdx];
    if (!targetEx || !targetSet) return;

    const repsRes = parseAndValidateNumericDraft(targetSet.repsDraft, SET_REPS_SPEC);
    const loadRes =
      targetEx.equipment === 'bodyweight'
        ? { valid: true, value: 0, error: null }
        : parseAndValidateNumericDraft(targetSet.loadDraft, setLoadSpec);

    if (!repsRes.valid || !loadRes.valid) {
      setSessionExercises((prev) =>
        prev.map((ex, i) =>
          i !== exIdx
            ? ex
            : {
                ...ex,
                sets: ex.sets.map((s, j) =>
                  j !== setIdx
                    ? s
                    : {
                        ...s,
                        repsError: repsRes.valid ? null : repsRes.error,
                        loadError: loadRes.valid ? null : loadRes.error,
                      },
                ),
              },
        ),
      );
      if (!loadRes.valid) {
        inputRefs.current.get(`load-${exIdx}-${setIdx}`)?.focus();
      } else {
        inputRefs.current.get(`reps-${exIdx}-${setIdx}`)?.focus();
      }
      return;
    }

    const validReps = repsRes.value!;
    const validLoad = loadRes.value!;
    const wasDone = targetSet.done;

    setSessionExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex;
        const nextSets = ex.sets.map((s, j) => {
          if (j !== setIdx) return s;
          const nextDone = !s.done;
          const weightKg =
            ex.equipment === 'bodyweight'
              ? 0
              : Math.round(parseWeightToKg(validLoad, profile.unitPreference) * 10) / 10;
          const candidate: LoggedSet = { reps: validReps, weightKg, rpe: 8 };
          const pr = nextDone && isSetNewPr(ex.exerciseId, candidate, historyMap);
          return {
            ...s,
            reps: validReps,
            loadDisplay: validLoad,
            repsError: null,
            loadError: null,
            done: nextDone,
            isPr: pr,
          };
        });
        return { ...ex, sets: nextSets };
      }),
    );

    if (!wasDone) {
      startRestTimer(targetEx.restSeconds || restPreset);
    }
  };

  const totalSets = sessionExercises.reduce((sum, ex) => sum + ex.sets.length, 0);
  const completedSets = sessionExercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.done).length,
    0,
  );
  const prCount = sessionExercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.isPr).length,
    0,
  );

  const handleFinishSession = async () => {
    let firstInvalidKey: string | null = null;
    const validated = sessionExercises.map((ex, exIdx) => ({
      ...ex,
      sets: ex.sets.map((s, setIdx) => {
        const hasCheckedSets = ex.sets.some((item) => item.done);
        const shouldValidate = !hasCheckedSets || s.done;
        if (!shouldValidate) return s;

        const repsRes = parseAndValidateNumericDraft(s.repsDraft, SET_REPS_SPEC);
        const loadRes =
          ex.equipment === 'bodyweight'
            ? { valid: true, value: 0, error: null }
            : parseAndValidateNumericDraft(s.loadDraft, setLoadSpec);

        if (!loadRes.valid && !firstInvalidKey) {
          firstInvalidKey = `load-${exIdx}-${setIdx}`;
        } else if (!repsRes.valid && !firstInvalidKey) {
          firstInvalidKey = `reps-${exIdx}-${setIdx}`;
        }

        return {
          ...s,
          reps: repsRes.valid && repsRes.value !== undefined ? repsRes.value : s.reps,
          repsError: repsRes.valid ? null : repsRes.error,
          loadDisplay: loadRes.valid && loadRes.value !== undefined ? loadRes.value : s.loadDisplay,
          loadError: loadRes.valid ? null : loadRes.error,
        };
      }),
    }));

    if (firstInvalidKey) {
      setSessionExercises(validated);
      inputRefs.current.get(firstInvalidKey)?.focus();
      return;
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    const existing = logs.find((l) => l.dateIso === todayIso);

    const loggedEntries: LoggedExerciseEntry[] = validated
      .map((ex) => {
        const checkedSets = ex.sets.filter((s) => s.done);
        const setsToSave = (checkedSets.length > 0 ? checkedSets : ex.sets).map((s) => ({
          reps: Math.max(1, s.reps),
          weightKg:
            ex.equipment === 'bodyweight'
              ? 0
              : Math.round(parseWeightToKg(s.loadDisplay, profile.unitPreference) * 10) / 10,
          rpe: 8,
        }));
        return {
          exerciseId: ex.exerciseId,
          exerciseName: ex.exerciseName,
          primaryMuscles: ex.primaryMuscles,
          secondaryMuscles: ex.secondaryMuscles,
          sets: setsToSave,
        };
      })
      .filter((ex) => ex.sets.length > 0);

    const entry: DailyLogEntry = existing
      ? {
          ...existing,
          exercises: [...existing.exercises, ...loggedEntries],
        }
      : {
          id: `log-${todayIso}`,
          dateIso: todayIso,
          weightKg: profile.weightKg,
          exercises: loggedEntries,
          dietAdherencePct: 88,
          hydrationMet: true,
          hunger: 3,
          energy: 4,
          soreness: 2,
          sleepHours: 7.5,
        };

    await addOrUpdateDailyLog(entry);
    navigate('/log');
  };

  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <h1 className="font-display mt-1 text-2xl font-bold text-[var(--ink-primary)] md:text-3xl">
            {activeDay ? `Day ${activeDay.dayIndex}: ${activeDay.title}` : 'Live Workout Session'}
          </h1>
          <p className="font-mono-tabular mt-1 text-xs text-[var(--ink-secondary)]">
            {completedSets} / {totalSets} sets checked · {prCount} new PR{prCount === 1 ? '' : 's'} today
          </p>
        </div>

        <button
          type="button"
          onClick={handleFinishSession}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent-rust)] px-5 py-2.5 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)]"
        >
          <Check className="h-4 w-4" />
          Finish & Save Session
        </button>
      </div>

      {/* Built-In Rest Timer Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-5 py-4">
        <div className="flex items-center gap-3">
          <Timer className="h-5 w-5 text-[var(--accent-rust)]" />
          <div>
            <span className="block text-xs font-medium text-[var(--ink-muted)]">Rest Timer</span>
            <span className="font-mono-tabular text-2xl font-bold text-[var(--ink-primary)]">
              {formatClock(restRemaining)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[60, 90, 120].map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => startRestTimer(sec)}
              className={`font-mono-tabular rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                restPreset === sec && timerRunning
                  ? 'border-[var(--accent-rust)] bg-[var(--accent-rust)] text-[var(--on-accent)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
              }`}
            >
              {sec}s
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              if (restRemaining === 0) startRestTimer(restPreset);
              else setTimerRunning((r) => !r);
            }}
            aria-label={timerRunning ? 'Pause rest timer' : 'Start rest timer'}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 text-[var(--ink-primary)]"
          >
            {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              setRestRemaining(0);
            }}
            aria-label="Reset rest timer"
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 text-[var(--ink-secondary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-label={soundEnabled ? 'Mute rest chime' : 'Enable rest chime'}
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 text-[var(--ink-secondary)]"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Exercise Cards */}
      <div className="space-y-4">
        {sessionExercises.map((ex, exIdx) => (
          <article
            key={ex.exerciseId}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                  {ex.exerciseName}
                </h2>
                <p className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
                  {ex.lastCue} · Rest {ex.restSeconds}s · {ex.equipment}
                </p>
              </div>
              {ex.sets.some((s) => s.isPr) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-rust)] px-2.5 py-1 text-xs font-semibold text-[var(--on-accent)]">
                  <Award className="h-3.5 w-3.5" />
                  New PR
                </span>
              )}
            </div>

            <div className="mt-3 space-y-2.5">
              {ex.sets.map((setItem, setIdx) => {
                const rowError = setItem.loadError || setItem.repsError;
                return (
                  <div
                    key={setIdx}
                    className={`rounded-lg border px-3 py-2 transition-colors ${
                      setItem.done
                        ? 'border-[var(--accent-green)] bg-[var(--accent-green-soft)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-end gap-2 sm:grid sm:grid-cols-12">
                      <span className="font-mono-tabular w-full text-xs font-semibold text-[var(--ink-secondary)] sm:col-span-2 sm:w-auto sm:self-center">
                        Set {setIdx + 1}
                      </span>

                      <NumericField
                        ref={registerInputRef(`load-${exIdx}-${setIdx}`)}
                        id={`set-load-${exIdx}-${setIdx}`}
                        label={`Load (${unitLabel})`}
                        kind="decimal"
                        compact
                        required={ex.equipment !== 'bodyweight'}
                        disabled={ex.equipment === 'bodyweight'}
                        enterKeyHint="next"
                        containerClassName="min-w-0 flex-1 sm:col-span-4"
                        labelClassName="block text-[10px] font-medium uppercase text-[var(--ink-muted)]"
                        value={setItem.loadDraft}
                        error={null}
                        inputClassName={setItem.loadError ? '!border-[var(--accent-rust)]' : ''}
                        onChange={(raw) => handleDraftChange(exIdx, setIdx, 'load', raw)}
                        onBlur={() => handleFieldBlur(exIdx, setIdx, 'load')}
                      />

                      <NumericField
                        ref={registerInputRef(`reps-${exIdx}-${setIdx}`)}
                        id={`set-reps-${exIdx}-${setIdx}`}
                        label="Reps"
                        kind="integer"
                        compact
                        required
                        enterKeyHint="done"
                        containerClassName="w-20 shrink-0 sm:col-span-3 sm:w-auto"
                        labelClassName="block text-[10px] font-medium uppercase text-[var(--ink-muted)]"
                        value={setItem.repsDraft}
                        error={null}
                        inputClassName={setItem.repsError ? '!border-[var(--accent-rust)]' : ''}
                        onChange={(raw) => handleDraftChange(exIdx, setIdx, 'reps', raw)}
                        onBlur={() => handleFieldBlur(exIdx, setIdx, 'reps')}
                      />

                      <div className="shrink-0 sm:col-span-3 sm:flex sm:justify-end">
                        <button
                          type="button"
                          onClick={() => toggleSetDone(exIdx, setIdx)}
                          aria-pressed={setItem.done}
                          className={`inline-flex min-h-[40px] items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:min-h-[34px] ${
                            setItem.done
                              ? 'bg-[var(--accent-green)] text-[var(--on-accent)]'
                              : 'border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-rust)]'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          {setItem.done ? 'Done' : 'Check'}
                        </button>
                      </div>
                    </div>

                    {rowError && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--accent-rust)]">
                        {rowError}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
