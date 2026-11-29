import React, { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';
import { generateWeeklyPhysiologyDigest } from '../../core/physiology/weeklyDigest';

export const PhysiologyDigestView: React.FC = () => {
  const { profile, logs, muscleStimulus } = useAtlas();
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [openCitation, setOpenCitation] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const recent = logs.slice(0, 7);
    const adherencePct =
      recent.length > 0
        ? recent.reduce((sum, l) => sum + l.dietAdherencePct, 0) / recent.length
        : 85;
    const avgHunger =
      recent.length > 0
        ? recent.reduce((sum, l) => sum + l.hunger, 0) / recent.length
        : 2.5;
    const consecutiveHighHungerDays = recent.filter((l) => l.hunger >= 4).length;

    const weights = logs.filter((l) => typeof l.weightKg === 'number');
    let weightChangeWeekKg: number | null = null;
    if (weights.length >= 2) {
      weightChangeWeekKg = weights[0].weightKg! - weights[weights.length - 1].weightKg!;
    }

    const weeklySetsTotal = Object.values(muscleStimulus).reduce(
      (sum, m) => sum + m.weeklySets,
      0,
    );

    return {
      adherencePct,
      avgHunger,
      consecutiveHighHungerDays,
      weightChangeWeekKg,
      weeklySetsTotal: Math.round(weeklySetsTotal),
    };
  }, [logs, muscleStimulus]);

  const digest = useMemo(
    () =>
      generateWeeklyPhysiologyDigest({
        weekNumber: selectedWeek,
        goal: profile.goal,
        modality: profile.modality,
        adherencePct: metrics.adherencePct,
        weightChangeWeekKg: metrics.weightChangeWeekKg,
        avgHunger: metrics.avgHunger,
        consecutiveHighHungerDays: metrics.consecutiveHighHungerDays,
        plateauDays: 0,
        weeklySetsTotal: metrics.weeklySetsTotal,
      }),
    [selectedWeek, profile.goal, profile.modality, metrics],
  );

  return (
    <div className="space-y-8">
      <div data-tour-id="physiology-header" className="border-b border-[var(--border-hairline)] pb-6">
        <h1 className="font-display text-3xl font-bold text-[var(--ink-primary)] md:text-4xl">
          What Is Changing Inside & Out
        </h1>
        <p className="mt-1.5 max-w-[68ch] text-sm text-[var(--ink-secondary)]">
          Evidence-based weekly adaptations synced to your energy phase ({profile.goal.replace(/_/g, ' ')}), training modality, and logged bio-feedback.
        </p>

        {/* Week Selector Strip */}
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Select program week">
          {[1, 2, 3, 4, 6, 8, 12, 16, 24].map((wk) => (
            <button
              key={wk}
              type="button"
              onClick={() => setSelectedWeek(wk)}
              className={`font-mono-tabular rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedWeek === wk
                  ? 'border-[var(--accent-rust)] bg-[var(--accent-rust)] text-[var(--on-accent)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Week {wk}
            </button>
          ))}
        </div>
      </div>

      {/* Phase Header & Compliance Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-4">
        <div>
          <span className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[var(--accent-green)]">
            {digest.weekRangeLabel}
          </span>
          <h2 className="font-display mt-0.5 text-2xl font-bold text-[var(--ink-primary)]">
            {digest.phaseTitle}
          </h2>
        </div>

        <div className="font-mono-tabular flex flex-wrap gap-4 text-xs text-[var(--ink-primary)]">
          <span>Logged Adherence: {Math.round(metrics.adherencePct)}%</span>
          <span>Weekly Sets: {metrics.weeklySetsTotal}</span>
          <span>Avg Hunger: {metrics.avgHunger.toFixed(1)} / 5</span>
        </div>
      </div>

      {/* Reactive Log-Triggered Callout */}
      {digest.reactiveCallout && (
        <div
          className={`rounded-xl border p-5 ${
            digest.reactiveCallout.tone === 'sage'
              ? 'border-[var(--accent-green)] bg-[var(--accent-green-soft)]'
              : 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)]'
          }`}
        >
          <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
            {digest.reactiveCallout.title}
          </h3>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {digest.reactiveCallout.guidance}
          </p>
        </div>
      )}

      {/* Editorial Two-Column Split: Beneath the Surface vs. Visible Shifts */}
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="space-y-4">
          <h3 className="font-display border-b border-[var(--accent-green)] pb-2 text-xl font-bold text-[var(--ink-primary)]">
            Beneath the Surface (Internal Physiology)
          </h3>

          <div className="space-y-4">
            {digest.internalChanges.map((item) => {
              const isOpen = openCitation === item.heading;
              return (
                <article
                  key={item.heading}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                      {item.heading}
                    </h4>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-label={`Source citation for ${item.heading}`}
                      onClick={() => setOpenCitation(isOpen ? null : item.heading)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-green)]"
                    >
                      <Info className="h-3 w-3" />
                      Source
                    </button>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {item.summary}
                  </p>
                  {isOpen && (
                    <p className="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--ink-primary)]">
                      <strong>{item.citation.label}:</strong> {item.citation.detail}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="font-display border-b border-[var(--accent-rust)] pb-2 text-xl font-bold text-[var(--ink-primary)]">
            Visible & Scale Shifts
          </h3>

          <div className="space-y-4">
            {digest.physicalChanges.map((item) => (
              <article
                key={item.heading}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5"
              >
                <h4 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                  {item.heading}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {item.summary}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Clear Non-Medical Educational Disclaimer */}
      <footer className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-4 text-xs leading-relaxed text-[var(--ink-muted)]">
        {digest.disclaimer}
      </footer>
    </div>
  );
};
