import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, RefreshCw, Utensils, Dumbbell } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';
import { findExerciseSubstitutions } from '../../core/exercises/exerciseCatalog';
import type { ExerciseRecord } from '../../core/types/domain';
import { formatHeight, formatWeight } from '../../core/units/units';

export const PlanOverview: React.FC = () => {
  const { profile, hasOnboarded, nutritionPlan, mealPlan, swapMealSlot, trainingJourney } = useAtlas();
  const [swappedMap, setSwappedMap] = useState<Record<string, ExerciseRecord>>({});

  const handleCycleSub = (originalId: string, currentEx: ExerciseRecord) => {
    const subs = findExerciseSubstitutions(currentEx, profile.modality, profile.equipment, 5);
    if (subs.length === 0) return;
    const nextIdx = (subs.findIndex((s) => s.id === currentEx.id) + 1) % subs.length;
    setSwappedMap((prev) => ({ ...prev, [originalId]: subs[nextIdx] }));
  };

  return (
    <div className="space-y-10">
      <div
        data-tour-id="plan-overview-header"
        className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6"
      >
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--ink-primary)] md:text-4xl">
            Curated Nutrition & Training Plan
          </h1>
          <p className="mt-1.5 max-w-[65ch] text-sm text-[var(--ink-secondary)]">
            {profile.name} · {formatHeight(profile.heightCm, profile.unitPreference)} ·{' '}
            {formatWeight(profile.weightKg, profile.unitPreference).label} ·{' '}
            {trainingJourney.modalityLabel}
          </p>
        </div>

        <Link
          to="/onboarding"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]"
        >
          {hasOnboarded ? 'Edit Biometrics & Gear' : 'Personalize My Plan'}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Diet Break Alert if triggered */}
      {nutritionPlan.dietBreakSuggested && nutritionPlan.dietBreakReason && (
        <div className="rounded-xl border border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] p-5">
          <h2 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
            Planned Maintenance Diet Break Suggested
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {nutritionPlan.dietBreakReason}
          </p>
        </div>
      )}

      {/* Energy & Macro Blueprint */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
            Daily Energy & Macro Targets
          </h2>
          <span className="font-mono-tabular text-xs text-[var(--ink-muted)]">
            Formula: {nutritionPlan.formulaUsed === 'katch_mcardle' ? 'Katch-McArdle (LBM)' : 'Mifflin-St Jeor (1990)'} · BMR {nutritionPlan.selectedBmr} kcal
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <span className="block text-xs font-medium text-[var(--ink-muted)]">Daily Target</span>
            <span className="font-mono-tabular mt-1 block text-2xl font-semibold text-[var(--accent-rust)]">
              {nutritionPlan.dailyCalories} kcal
            </span>
            <span className="font-mono-tabular mt-1 block text-xs text-[var(--ink-secondary)]">
              TDEE band {nutritionPlan.tdeeBandLow} to {nutritionPlan.tdeeBandHigh}
            </span>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <span className="block text-xs font-medium text-[var(--ink-muted)]">Protein</span>
            <span className="font-mono-tabular mt-1 block text-2xl font-semibold text-[var(--ink-primary)]">
              {nutritionPlan.macros.proteinGrams} g
            </span>
            <span className="font-mono-tabular mt-1 block text-xs text-[var(--ink-secondary)]">
              {nutritionPlan.macros.proteinPerKgBw} g/kg across {nutritionPlan.macros.mealsPerDay} meals
            </span>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <span className="block text-xs font-medium text-[var(--ink-muted)]">Carbohydrates</span>
            <span className="font-mono-tabular mt-1 block text-2xl font-semibold text-[var(--ink-primary)]">
              {nutritionPlan.macros.carbsGrams} g
            </span>
            <span className="mt-1 block text-xs text-[var(--ink-secondary)]">
              Training fuel & glycogen
            </span>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <span className="block text-xs font-medium text-[var(--ink-muted)]">Dietary Fat</span>
            <span className="font-mono-tabular mt-1 block text-2xl font-semibold text-[var(--ink-primary)]">
              {nutritionPlan.macros.fatGrams} g
            </span>
            <span className="mt-1 block text-xs text-[var(--ink-secondary)]">
              Floor &gt;= 0.7 g/kg protected
            </span>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <span className="block text-xs font-medium text-[var(--ink-muted)]">Fiber & Hydration</span>
            <span className="font-mono-tabular mt-1 block text-2xl font-semibold text-[var(--accent-green)]">
              {nutritionPlan.macros.fiberGrams} g / {nutritionPlan.macros.hydrationLiters} L
            </span>
            <span className="mt-1 block text-xs text-[var(--ink-secondary)]">
              Daily baseline target
            </span>
          </div>
        </div>

        <p className="text-xs text-[var(--ink-secondary)]">
          {nutritionPlan.weeklyRateNote}. {nutritionPlan.calibrationNote}
        </p>
      </section>

      {/* Regional Meal Plan with 1-Click Meal Swap */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Utensils className="h-5 w-5 text-[var(--accent-green)]" />
            <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
              Regional Meal Blueprint ({profile.cuisineStyle.replace(/_/g, ' ')})
            </h2>
          </div>
          <span className="text-xs text-[var(--ink-muted)]">
            1-click meal swaps keep your calorie and macro split aligned
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {mealPlan.map((meal) => (
            <article
              key={meal.slotKey}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-green)]">
                    {meal.slot}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular text-xs text-[var(--ink-muted)]">
                      {meal.calories} kcal
                    </span>
                    {meal.alternativesCount > 1 && (
                      <button
                        type="button"
                        onClick={() => swapMealSlot(meal.slotKey)}
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-green)]"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Swap Meal
                      </button>
                    )}
                  </div>
                </div>
                <h3 className="font-display mt-1.5 text-lg font-semibold text-[var(--ink-primary)]">
                  {meal.title}
                </h3>
                <ul className="mt-2.5 list-disc space-y-1 pl-4 text-sm text-[var(--ink-secondary)]">
                  {meal.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="font-mono-tabular mt-4 flex flex-wrap gap-3 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--ink-primary)]">
                <span>P {meal.proteinGrams}g</span>
                <span>C {meal.carbsGrams}g</span>
                <span>F {meal.fatGrams}g</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Curated Training Split with Direct Session Runner Launch */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Dumbbell className="h-5 w-5 text-[var(--accent-rust)]" />
            <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
              {trainingJourney.splitName}
            </h2>
          </div>
          <span className="text-xs text-[var(--ink-secondary)]">
            {trainingJourney.progressionRule}
          </span>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {trainingJourney.days.map((day) => (
            <article
              key={day.dayIndex}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                <div>
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-rust)]">
                    DAY {day.dayIndex}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                    {day.title}
                  </h3>
                  {day.conditioningNote && (
                    <p className="mt-1 text-xs text-[var(--accent-green)]">{day.conditioningNote}</p>
                  )}
                </div>

                <Link
                  to={`/workout?day=${day.dayIndex}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent-rust)] px-3 py-1.5 text-xs font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)]"
                >
                  <Play className="h-3 w-3" />
                  Start Session
                </Link>
              </div>

              <ul className="divide-y divide-[var(--border-hairline)]">
                {day.exercises.map((item) => {
                  const key = `${day.dayIndex}-${item.exercise.id}`;
                  const activeEx = swappedMap[key] ?? item.exercise;
                  return (
                    <li key={key} className="flex items-start justify-between gap-3 py-3">
                      <div>
                        <p className="text-sm font-semibold text-[var(--ink-primary)]">
                          {activeEx.name}
                        </p>
                        <p className="font-mono-tabular mt-0.5 text-xs text-[var(--ink-secondary)]">
                          {item.sets} sets x {item.repRange} · Rest {item.restSeconds}s · {activeEx.equipment}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCycleSub(key, activeEx)}
                        title="Swap with equipment-compatible exercise"
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Swap
                      </button>
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
