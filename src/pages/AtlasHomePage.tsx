import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Activity, CalendarCheck, Sparkles } from 'lucide-react';
import { AnatomyExplorer } from '../components/anatomy/AnatomyExplorer';
import { MuscleDrawer } from '../components/anatomy/MuscleDrawer';
import { TodaysFocusBar } from '../components/layout/TodaysFocusBar';
import { WelcomeGate } from '../components/onboarding/WelcomeGate';
import { useAtlas } from '../state/AtlasContext';
import type { BodyView, InteractiveMuscleId, SexModel } from '../core/types/domain';
import { formatWeight } from '../core/units/units';

export const AtlasHomePage: React.FC = () => {
  const { isReady, appMode, profile, hasOnboarded, nutritionPlan, logs, muscleStimulus } = useAtlas();
  const [sex, setSex] = useState<SexModel>(profile.sex);
  const [view, setView] = useState<BodyView>('anterior');
  const [selectedMuscle, setSelectedMuscle] = useState<InteractiveMuscleId | null>(null);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);

  useEffect(() => {
    setSex(profile.sex);
  }, [profile.sex]);

  if (!isReady) {
    return (
      <div className="flex min-h-[360px] items-center justify-center text-sm text-[var(--ink-muted)]">
        Loading Terra Atlas...
      </div>
    );
  }

  if (appMode === 'welcome') {
    return <WelcomeGate />;
  }

  const totalWeeklySets = Math.round(
    Object.values(muscleStimulus).reduce((sum, m) => sum + m.weeklySets, 0),
  );

  return (
    <div>
      <TodaysFocusBar />

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left 7 Columns: Editorial Anatomy Stage */}
        <section className="min-w-0 space-y-4 lg:col-span-7">
          <div>
            <h1 className="font-display text-3xl font-bold text-[var(--ink-primary)] md:text-4xl">
              Interactive Muscle & Physiology Atlas
            </h1>
            <p className="mt-1.5 max-w-[62ch] text-sm text-[var(--ink-secondary)]">
              Inspect male and female anatomy across front and back planes. Hover anywhere on the body to separate muscles and inspect biomechanics, recovery status, and equipment-matched exercises.
            </p>
          </div>

          <AnatomyExplorer
            sex={sex}
            onSexChange={setSex}
            view={view}
            onViewChange={setView}
            selectedMuscle={selectedMuscle}
            onSelectMuscle={setSelectedMuscle}
            showHeatmap={showHeatmap}
            onSetHeatmap={setShowHeatmap}
            stimulusMap={muscleStimulus}
          />
        </section>

        {/* Right 5 Columns: Asymmetric Editorial Specimen Summary & Quick Actions */}
        <aside className="flex min-w-0 flex-col gap-5 lg:col-span-5 lg:pt-16">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                  {hasOnboarded || appMode === 'demo'
                    ? `${profile.name}'s Active Protocol`
                    : 'Baseline Calibration Preview'}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  {profile.goal.replace(/_/g, ' ')} · {profile.modality.replace(/_/g, ' ')}
                </p>
              </div>
              <Link
                to="/onboarding"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent-rust)] px-3.5 py-2 text-xs font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)]"
              >
                {hasOnboarded ? 'Edit Setup' : 'Personalize'}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--border-hairline)] pt-5">
              <div>
                <dt className="text-xs text-[var(--ink-muted)]">Daily Energy Target</dt>
                <dd className="font-mono-tabular mt-0.5 text-xl font-semibold text-[var(--accent-rust)]">
                  {nutritionPlan.dailyCalories} kcal
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--ink-muted)]">Protein / Weight</dt>
                <dd className="font-mono-tabular mt-0.5 text-xl font-semibold text-[var(--ink-primary)]">
                  {nutritionPlan.macros.proteinGrams}g / {formatWeight(profile.weightKg, profile.unitPreference).label}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--ink-muted)]">7-Day Working Sets</dt>
                <dd className="font-mono-tabular mt-0.5 text-lg font-semibold text-[var(--accent-green)]">
                  {totalWeeklySets} sets
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--ink-muted)]">Logged Days</dt>
                <dd className="font-mono-tabular mt-0.5 text-lg font-semibold text-[var(--ink-primary)]">
                  {logs.length} entries
                </dd>
              </div>
            </dl>
          </div>

          {/* Direct Navigation List */}
          <div className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
            <Link
              to="/log"
              className="flex items-center justify-between gap-4 p-5 transition-colors hover:bg-[var(--bg-surface)]"
            >
              <div className="flex items-start gap-3">
                <CalendarCheck className="mt-0.5 h-5 w-5 text-[var(--accent-rust)]" />
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                    Log Today&apos;s Session & Bio-Feedback
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    Record sets, cardio, scale weight, hunger, and soreness to update the recovery heatmap.
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
            </Link>

            <Link
              to="/physiology"
              className="flex items-center justify-between gap-4 p-5 transition-colors hover:bg-[var(--bg-surface)]"
            >
              <div className="flex items-start gap-3">
                <Activity className="mt-0.5 h-5 w-5 text-[var(--accent-green)]" />
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                    Weekly Internal & Physical Digest
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    Understand glycogen fluid shifts, neural drive, and appetite signaling with citations.
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
            </Link>

            <Link
              to="/physique"
              className="flex items-center justify-between gap-4 p-5 transition-colors hover:bg-[var(--bg-surface)]"
            >
              <div className="flex items-start gap-3">
                <Sparkles className="mt-0.5 h-5 w-5 text-[var(--accent-wood)]" />
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                    Parametric Physique Trajectory
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    Scrub Week 0 to Week 24 vector silhouette shifts and compare against Day 1.
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
            </Link>
          </div>
        </aside>

        <MuscleDrawer
          muscleId={selectedMuscle}
          onClose={() => setSelectedMuscle(null)}
          onSelectMuscle={(nextId) => setSelectedMuscle(nextId)}
        />
      </div>
    </div>
  );
};
