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
import type { DailyLogEntry, LoggedExerciseEntry, LoggedSet } from '../../core/types/domain';

interface EditableSetState {
  reps: number;
  loadDisplay: number;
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
        sets: suggested.map((s) => ({
          reps: s.reps,
          loadDisplay: isBw ? 0 : formatWeight(s.weightKg, profile.unitPreference).value,
          done: false,
          isPr: false,
        })),
      };
    });
  });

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

  const toggleSetDone = (exIdx: number, setIdx: number) => {
    setSessionExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex;
        const nextSets = ex.sets.map((s, j) => {
          if (j !== setIdx) return s;
          const nextDone = !s.done;
          const weightKg =
            ex.equipment === 'bodyweight'
              ? 0
              : Math.round(parseWeightToKg(s.loadDisplay, profile.unitPreference) * 10) / 10;
          const candidate: LoggedSet = { reps: s.reps, weightKg, rpe: 8 };
          const pr = nextDone && isSetNewPr(ex.exerciseId, candidate, historyMap);
          return { ...s, done: nextDone, isPr: pr };
        });
        return { ...ex, sets: nextSets };
      }),
    );

    const targetEx = sessionExercises[exIdx];
    const targetSet = targetEx?.sets[setIdx];
    if (targetEx && targetSet && !targetSet.done) {
      startRestTimer(targetEx.restSeconds || restPreset);
    }
  };

  const updateSetField = (
    exIdx: number,
    setIdx: number,
    field: 'reps' | 'loadDisplay',
    value: number,
  ) => {
    setSessionExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s, j) => (j === setIdx ? { ...s, [field]: Math.max(0, value) } : s)),
        };
      }),
    );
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
    const todayIso = new Date().toISOString().slice(0, 10);
    const existing = logs.find((l) => l.dateIso === todayIso);

    const loggedEntries: LoggedExerciseEntry[] = sessionExercises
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
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-rust)] px-5 py-2.5 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)]"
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
              {ex.sets.map((setItem, setIdx) => (
                <div
                  key={setIdx}
                  className={`grid grid-cols-12 items-center gap-2 rounded-lg border px-3 py-2 transition-colors ${
                    setItem.done
                      ? 'border-[var(--accent-green)] bg-[var(--accent-green-soft)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]'
                  }`}
                >
                  <span className="font-mono-tabular col-span-2 text-xs font-semibold text-[var(--ink-secondary)]">
                    Set {setIdx + 1}
                  </span>

                  <div className="col-span-4">
                    <label
                      htmlFor={`set-load-${exIdx}-${setIdx}`}
                      className="block text-[10px] font-medium uppercase text-[var(--ink-muted)]"
                    >
                      Load ({unitLabel})
                    </label>
                    <input
                      id={`set-load-${exIdx}-${setIdx}`}
                      type="number"
                      step={2.5}
                      min={0}
                      disabled={ex.equipment === 'bodyweight'}
                      value={setItem.loadDisplay}
                      onChange={(e) => updateSetField(exIdx, setIdx, 'loadDisplay', Number(e.target.value))}
                      className="font-mono-tabular w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 py-1 text-sm text-[var(--ink-primary)] disabled:opacity-50"
                    />
                  </div>

                  <div className="col-span-3">
                    <label
                      htmlFor={`set-reps-${exIdx}-${setIdx}`}
                      className="block text-[10px] font-medium uppercase text-[var(--ink-muted)]"
                    >
                      Reps
                    </label>
                    <input
                      id={`set-reps-${exIdx}-${setIdx}`}
                      type="number"
                      min={1}
                      max={100}
                      value={setItem.reps}
                      onChange={(e) => updateSetField(exIdx, setIdx, 'reps', Number(e.target.value))}
                      className="font-mono-tabular w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 py-1 text-sm text-[var(--ink-primary)]"
                    />
                  </div>

                  <div className="col-span-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleSetDone(exIdx, setIdx)}
                      aria-pressed={setItem.done}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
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
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
