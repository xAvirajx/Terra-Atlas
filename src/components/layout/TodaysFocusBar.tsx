import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Play, Scale } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';
import { formatWeight, parseWeightToKg } from '../../core/units/units';

export const TodaysFocusBar: React.FC = () => {
  const { profile, logs, nutritionPlan, trainingJourney, quickLogWeightToday } = useAtlas();

  const todayIso = new Date().toISOString().slice(0, 10);
  const todayLog = logs.find((l) => l.dateIso === todayIso);

  const initialDisplay = formatWeight(
    todayLog?.weightKg ?? profile.weightKg,
    profile.unitPreference,
  );
  const [weightInput, setWeightInput] = useState<number>(initialDisplay.value);
  const [savedWeight, setSavedWeight] = useState<boolean>(false);

  const scheduledDay = useMemo(() => {
    const workoutSessionsCount = logs.filter((l) => l.exercises.length > 0).length;
    const idx = workoutSessionsCount % Math.max(1, trainingJourney.days.length);
    return trainingJourney.days[idx] ?? trainingJourney.days[0];
  }, [logs, trainingJourney.days]);

  const adherencePct = todayLog?.dietAdherencePct ?? null;

  const handleQuickWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (weightInput <= 0) return;
    const kg = parseWeightToKg(weightInput, profile.unitPreference);
    await quickLogWeightToday(kg);
    setSavedWeight(true);
    window.setTimeout(() => setSavedWeight(false), 2000);
  };

  return (
    <section
      aria-label="Today's Focus"
      className="mb-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 md:px-6 md:py-4"
    >
      <div className="grid gap-4 lg:grid-cols-12 lg:items-center">
        {/* Scheduled Workout CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-5">
          <div>
            <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-rust)]">
              Today&apos;s Focus
            </span>
            <p className="font-display text-base font-bold text-[var(--ink-primary)]">
              {scheduledDay
                ? `Day ${scheduledDay.dayIndex}: ${scheduledDay.title}`
                : 'Active Recovery Day'}
            </p>
            <p className="text-xs text-[var(--ink-secondary)]">
              {scheduledDay
                ? `${scheduledDay.exercises.length} curated exercises matched to your gear`
                : 'Light Zone-2 movement and hydration'}
            </p>
          </div>
          {scheduledDay && (
            <Link
              to={`/workout?day=${scheduledDay.dayIndex}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--accent-rust)] px-3.5 py-2 text-xs font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)]"
            >
              <Play className="h-3.5 w-3.5" />
              Start Session
            </Link>
          )}
        </div>

        {/* Energy & Protein Mini-Bar */}
        <div className="border-t border-[var(--border-hairline)] pt-3 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--ink-secondary)]">Daily Fuel Target</span>
            <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
              {nutritionPlan.dailyCalories} kcal · {nutritionPlan.macros.proteinGrams}g P
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
            <div
              className="h-full rounded-full bg-[var(--accent-green)] transition-all"
              style={{ width: `${adherencePct ?? 72}%` }}
            />
          </div>
          <p className="font-mono-tabular mt-1 text-[11px] text-[var(--ink-muted)]">
            {adherencePct !== null
              ? `Today's logged diet adherence: ${adherencePct}%`
              : `C ${nutritionPlan.macros.carbsGrams}g · F ${nutritionPlan.macros.fatGrams}g`}
          </p>
        </div>

        {/* 1-Tap Morning Weight Quick Log */}
        <form
          onSubmit={handleQuickWeight}
          className="flex items-end gap-2 border-t border-[var(--border-hairline)] pt-3 lg:col-span-3 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0"
        >
          <div className="min-w-0 flex-1">
            <label
              htmlFor="todays-quick-weight"
              className="flex items-center gap-1 text-[11px] font-medium text-[var(--ink-secondary)]"
            >
              <Scale className="h-3 w-3 text-[var(--accent-wood)]" />
              Quick weight ({initialDisplay.unit})
            </label>
            <input
              id="todays-quick-weight"
              type="number"
              step={0.1}
              min={30}
              max={450}
              value={weightInput}
              onChange={(e) => setWeightInput(Number(e.target.value) || 0)}
              className="font-mono-tabular mt-1 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-sm text-[var(--ink-primary)]"
            />
          </div>
          <button
            type="submit"
            className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              savedWeight
                ? 'bg-[var(--accent-green)] text-[var(--on-accent)]'
                : 'border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-rust)]'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            {savedWeight ? 'Saved' : 'Log'}
          </button>
        </form>
      </div>
    </section>
  );
};
