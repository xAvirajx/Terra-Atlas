import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, ShieldCheck, Sliders, Sparkles } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';

export const WelcomeGate: React.FC = () => {
  const navigate = useNavigate();
  const { enterDemoMode } = useAtlas();

  const handleBuildProfile = () => {
    navigate('/onboarding');
  };

  const handleExploreDemo = () => {
    enterDemoMode(true);
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-4xl py-6 md:py-12">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-7 md:p-12">
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[var(--accent-rust)]">
          <Compass className="h-4 w-4" />
          <span className="font-mono-tabular uppercase tracking-widest">
            Terra Atlas · Local-First Physiology Studio
          </span>
        </div>

        <h1 className="font-display mt-4 max-w-[20ch] text-3xl font-bold leading-tight text-[var(--ink-primary)] md:text-5xl">
          Understand your muscles, fueling, and real adaptation.
        </h1>

        <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
          Explore dual-gender interactive anatomy, get nutrition targets and training splits matched strictly to your equipment, and track how your body adapts week by week. Everything stays private on your device.
        </p>

        {/* Two Clear Entry Paths */}
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <button
            type="button"
            onClick={handleBuildProfile}
            className="group flex flex-col justify-between rounded-xl border border-[var(--accent-rust)] bg-[var(--accent-rust)] p-6 text-left text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-rust-hover)]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-xs uppercase tracking-wider opacity-90">
                  Recommended Start
                </span>
                <Sliders className="h-4 w-4 opacity-90" />
              </div>
              <h2 className="font-display mt-2 text-2xl font-bold">
                Build My Own Profile
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed opacity-90">
                Enter your height, weight, starting physique, equipment, and cuisine in 60 seconds to calibrate your personal plan.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold">
              Start Personal Setup
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={handleExploreDemo}
            className="group flex flex-col justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-left text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-rust)]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--accent-green)]">
                  Instant Preview
                </span>
                <Sparkles className="h-4 w-4 text-[var(--accent-green)]" />
              </div>
              <h2 className="font-display mt-2 text-2xl font-bold">
                Explore with Demo Data First
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Load a sample athlete with 10 days of workouts, recovery heatmaps, and weekly trends plus a 6-step guided tour.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-rust)]">
              Launch Demo + Quick Tour
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-[var(--border-hairline)] pt-5 text-xs text-[var(--ink-muted)]">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[var(--accent-green)]" />
            100% private local storage (IndexedDB + JSON export)
          </span>
          <span>876 public-domain exercises mapped 1:1 to anatomy</span>
          <span>Switch between Demo and Personal mode anytime</span>
        </div>
      </div>
    </div>
  );
};
