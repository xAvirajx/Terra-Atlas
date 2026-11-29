import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';

interface TourStepConfig {
  id: string;
  route: string;
  selector: string;
  title: string;
  body: string;
}

const TOUR_STEPS: TourStepConfig[] = [
  {
    id: 'atlas',
    route: '/',
    selector: '[data-tour-id="atlas-stage"]',
    title: 'Interactive Muscle Atlas',
    body: 'Hover anywhere on the human body from head to toe (or tap Separate Muscles on touch devices) to spread muscle groups apart. Click any muscle to see plain-English anatomy and equipment-matched exercises.',
  },
  {
    id: 'heatmap',
    route: '/',
    selector: '[data-tour-id="atlas-mode-toggle"]',
    title: 'Explore vs. Recovery Heatmap',
    body: 'Switch between neutral anatomical exploration and your live Recovery Heatmap. Logged workouts tint muscles terracotta (<24h), ochre (rebuilding), or sage (ready to train).',
  },
  {
    id: 'plan',
    route: '/plan',
    selector: '[data-tour-id="plan-overview-header"]',
    title: 'Curated Nutrition & Split',
    body: 'Daily calorie and macro targets follow Mifflin-St Jeor or Katch-McArdle equations. Swap meals across your regional cuisine with one tap or launch any training day directly.',
  },
  {
    id: 'log',
    route: '/log',
    selector: '[data-tour-id="daily-log-form"]',
    title: 'Fast Daily Logging & Rest Timer',
    body: 'Logging takes under 60 seconds and feeds every chart automatically. Use the live Workout Session Runner for one-tap set check-offs, built-in rest timers, and automatic PR badges.',
  },
  {
    id: 'physiology',
    route: '/physiology',
    selector: '[data-tour-id="physiology-header"]',
    title: 'Weekly Physiology Digest',
    body: 'Understand what is changing beneath the surface: early glycogen water shifts, neural drive, appetite hormones, and hypertrophy timelines grounded in peer-reviewed research.',
  },
  {
    id: 'physique',
    route: '/physique',
    selector: '[data-tour-id="physique-stage"]',
    title: 'Realistic Physique Morph & Private Data',
    body: 'Scrub Week 0 to Week 24 to preview realistic silhouette shifts calibrated to your biometrics and logged adherence. All data stays 100% private on your device with JSON backup.',
  },
];

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const SpotlightTour: React.FC = () => {
  const { isTourOpen, tourStep, setTourStep, closeTour } = useAtlas();
  const navigate = useNavigate();
  const location = useLocation();
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [viewport, setViewport] = useState({ w: 1280, h: 800 });

  const stepConfig = TOUR_STEPS[Math.min(TOUR_STEPS.length - 1, Math.max(0, tourStep))];

  // Navigate to step's route when needed
  useEffect(() => {
    if (!isTourOpen) return;
    if (location.pathname !== stepConfig.route) {
      navigate(stepConfig.route);
    }
  }, [isTourOpen, stepConfig.route, location.pathname, navigate]);

  // Measure target element bounding rect across route transitions and resizes
  useEffect(() => {
    if (!isTourOpen) return;

    const measure = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      const el = document.querySelector(stepConfig.selector);
      if (!el) {
        setTargetRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      const pad = 8;
      setTargetRect({
        top: Math.max(8, r.top - pad),
        left: Math.max(8, r.left - pad),
        width: Math.min(window.innerWidth - 16, r.width + pad * 2),
        height: Math.min(window.innerHeight - 16, r.height + pad * 2),
      });
    };

    const el = document.querySelector(stepConfig.selector);
    if (el) {
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    const t1 = window.setTimeout(measure, 120);
    const t2 = window.setTimeout(measure, 340);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [isTourOpen, tourStep, location.pathname, stepConfig.selector]);

  // Keyboard shortcuts (Esc, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!isTourOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeTour(true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (tourStep < TOUR_STEPS.length - 1) setTourStep(tourStep + 1);
        else closeTour(true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (tourStep > 0) setTourStep(tourStep - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isTourOpen, tourStep, setTourStep, closeTour]);

  const cardStyle = useMemo<React.CSSProperties>(() => {
    if (viewport.w < 640 || !targetRect) {
      return {
        left: 16,
        right: 16,
        bottom: 16,
      };
    }
    const cardW = 390;
    const spaceBelow = viewport.h - (targetRect.top + targetRect.height);
    const placeBelow = spaceBelow >= 230 || targetRect.top < 240;
    const top = placeBelow
      ? Math.min(viewport.h - 230, targetRect.top + targetRect.height + 14)
      : Math.max(16, targetRect.top - 220);
    const left = Math.min(
      viewport.w - cardW - 16,
      Math.max(16, targetRect.left),
    );
    return {
      top,
      left,
      width: cardW,
    };
  }, [targetRect, viewport]);

  if (!isTourOpen) return null;

  const isFirst = tourStep === 0;
  const isLast = tourStep === TOUR_STEPS.length - 1;

  // Build SVG evenodd cutout path
  const cutoutPath = targetRect
    ? `M0,0 H${viewport.w} V${viewport.h} H0 Z M${targetRect.left},${targetRect.top} h${targetRect.width} v${targetRect.height} h${-targetRect.width} Z`
    : `M0,0 H${viewport.w} V${viewport.h} H0 Z`;

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label={`Guided walkthrough step ${tourStep + 1} of ${TOUR_STEPS.length}: ${stepConfig.title}`}
    >
      {/* Dimmed Backdrop with Spotlight Cutout */}
      <svg
        className="pointer-events-auto fixed inset-0 h-full w-full"
        viewBox={`0 0 ${viewport.w} ${viewport.h}`}
        preserveAspectRatio="none"
        onClick={() => closeTour(true)}
      >
        <path d={cutoutPath} fill="rgba(23, 21, 18, 0.62)" fillRule="evenodd" />
        {targetRect && (
          <rect
            x={targetRect.left}
            y={targetRect.top}
            width={targetRect.width}
            height={targetRect.height}
            rx={12}
            fill="none"
            stroke="var(--accent-rust)"
            strokeWidth={2.5}
          />
        )}
      </svg>

      {/* Earthy Tooltip Card */}
      <div
        style={cardStyle}
        onClick={(e) => e.stopPropagation()}
        className="fixed z-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 shadow-xl"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[var(--accent-rust)]">
            Step {tourStep + 1} of {TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={() => closeTour(true)}
            aria-label="Skip guided tour"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            Skip Tour
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <h2 className="font-display mt-2 text-xl font-bold text-[var(--ink-primary)]">
          {stepConfig.title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
          {stepConfig.body}
        </p>

        <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => setTourStep(Math.max(0, tourStep - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>

          <button
            type="button"
            onClick={() => {
              if (isLast) {
                closeTour(true);
                navigate('/');
              } else {
                setTourStep(tourStep + 1);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-rust)] px-4 py-1.5 text-xs font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)]"
          >
            {isLast ? 'Finish Tour' : 'Next'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
