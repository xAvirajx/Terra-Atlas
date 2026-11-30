import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Play, Scale } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';
import { formatWeight, parseWeightToKg } from '../../core/units/units';
import {
  formatNumericDraft,
  parseAndValidateNumericDraft,
  type NumericFieldSpec,
} from '../../core/units/numericValidation';
import { NumericField } from '../common/NumericField';

export const TodaysFocusBar: React.FC = () => {
  const { profile, logs, nutritionPlan, trainingJourney, quickLogWeightToday } = useAtlas();

  const todayIso = new Date().toISOString().slice(0, 10);
  const todayLog = logs.find((l) => l.dateIso === todayIso);

  const initialDisplay = formatWeight(
    todayLog?.weightKg ?? profile.weightKg,
    profile.unitPreference,
  );
  const [weightDraft, setWeightDraft] = useState<string>(() =>
    formatNumericDraft(initialDisplay.value, 1),
  );
  const [weightError, setWeightError] = useState<string | null>(null);
  const [savedWeight, setSavedWeight] = useState<boolean>(false);
  const weightInputRef = useRef<HTMLInputElement>(null);

  const weightSpec: NumericFieldSpec = useMemo(
    () =>
      profile.unitPreference === 'imperial'
        ? { kind: 'decimal', min: 66, max: 551, required: true, label: 'weight', unit: 'lb' }
        : { kind: 'decimal', min: 30, max: 250, required: true, label: 'weight', unit: 'kg' },
    [profile.unitPreference],
  );

  // Sync draft when unit preference or stored weight updates externally
  useEffect(() => {
    setWeightDraft(formatNumericDraft(initialDisplay.value, 1));
    setWeightError(null);
  }, [initialDisplay.value, initialDisplay.unit]);

  const scheduledDay = useMemo(() => {
    const workoutSessionsCount = logs.filter((l) => l.exercises.length > 0).length;
    const idx = workoutSessionsCount % Math.max(1, trainingJourney.days.length);
    return trainingJourney.days[idx] ?? trainingJourney.days[0];
  }, [logs, trainingJourney.days]);

  const adherencePct = todayLog?.dietAdherencePct ?? null;

  const handleQuickWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseAndValidateNumericDraft(weightDraft, weightSpec);
    if (!res.valid || res.value === undefined) {
      setWeightError(res.error);
      weightInputRef.current?.focus();
      return;
    }
    setWeightError(null);
    const kg = parseWeightToKg(res.value, profile.unitPreference);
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
          noValidate
          onSubmit={handleQuickWeight}
          className="flex flex-col gap-1 border-t border-[var(--border-hairline)] pt-3 lg:col-span-3 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0"
        >
          <div className="flex items-end gap-2">
            <NumericField
              ref={weightInputRef}
              id="todays-quick-weight"
              kind="decimal"
              compact
              required
              enterKeyHint="done"
              containerClassName="min-w-0 flex-1"
              labelClassName="flex items-center gap-1 text-[11px] font-medium text-[var(--ink-secondary)]"
              inputClassName="mt-1 !bg-[var(--bg-canvas)] !rounded-lg"
              label={
                <>
                  <Scale className="h-3 w-3 text-[var(--accent-wood)]" />
                  Quick weight ({initialDisplay.unit})
                </>
              }
              value={weightDraft}
              error={null}
              onChange={(raw) => {
                setWeightDraft(raw);
                if (weightError && parseAndValidateNumericDraft(raw, weightSpec).valid) {
                  setWeightError(null);
                }
              }}
              onBlur={() => {
                const res = parseAndValidateNumericDraft(weightDraft, weightSpec);
                setWeightError(res.valid ? null : res.error);
              }}
            />
            <button
              type="submit"
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:min-h-[34px] ${
                savedWeight
                  ? 'bg-[var(--accent-green)] text-[var(--on-accent)]'
                  : 'border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-rust)]'
              }`}
            >
              <Check className="h-3.5 w-3.5" />
              {savedWeight ? 'Saved' : 'Log'}
            </button>
          </div>
          {weightError && (
            <p role="alert" className="text-xs font-medium text-[var(--accent-rust)]">
              {weightError}
            </p>
          )}
        </form>
      </div>
    </section>
  );
};
