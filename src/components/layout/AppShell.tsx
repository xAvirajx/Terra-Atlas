import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { HelpCircle, Menu, Moon, Settings2, Sun, X } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';
import { SpotlightTour } from '../onboarding/SpotlightTour';
import { ProfileSettingsDrawer } from './ProfileSettingsDrawer';

const NAV_ITEMS = [
  { to: '/', label: 'Anatomy Atlas' },
  { to: '/plan', label: 'Nutrition & Split' },
  { to: '/log', label: 'Daily Log' },
  { to: '/physiology', label: 'Weekly Physiology' },
  { to: '/physique', label: 'Physique Morph' },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, toggleTheme, hasOnboarded, appMode, startTour } = useAtlas();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const handleThemeButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: Math.round(rect.left + rect.width / 2),
      y: Math.round(rect.top + rect.height / 2),
    });
  };

  return (
    <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Subtle 2.6% mineral paper grain overlay */}
      <svg className="mineral-grain" aria-hidden="true">
        <filter id="terra-mineral-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#terra-mineral-grain)" />
      </svg>

      {/* Slim Demo Mode Banner */}
      {appMode === 'demo' && (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--accent-green-soft)] px-4 py-2 text-center text-xs text-[var(--ink-primary)]">
          <span>Exploring with Demo Data · </span>
          <button
            type="button"
            onClick={() => navigate('/onboarding')}
            className="font-semibold text-[var(--accent-rust)] underline underline-offset-2 hover:text-[var(--accent-rust-hover)]"
          >
            Enter My Own Details
          </button>
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-6 py-3.5 md:px-10">
          <Link to="/" className="flex shrink-0 items-baseline gap-2.5 whitespace-nowrap">
            <span className="font-display text-xl font-bold tracking-tight text-[var(--ink-primary)]">
              Terra Atlas
            </span>
            <span className="font-mono-tabular hidden text-[11px] uppercase tracking-widest text-[var(--ink-muted)] xl:inline">
              Anatomy & Physiology
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors lg:px-3 ${
                    isActive
                      ? 'bg-[var(--bg-surface)] font-semibold text-[var(--accent-rust)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                startTour(0);
                navigate('/');
              }}
              aria-label="Open guided tour"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[var(--accent-rust)]" />
              <span className="hidden sm:inline">Guide</span>
            </button>

            <Link
              to="/onboarding"
              className="hidden shrink-0 whitespace-nowrap rounded-full border border-[var(--accent-rust)] bg-[var(--accent-rust)] px-3.5 py-1.5 text-xs font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)] sm:inline-flex"
            >
              {hasOnboarded ? 'Update Profile' : 'Personalize Plan'}
            </Link>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open profile and data backup settings"
              className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-2 text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
            >
              <Settings2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleThemeButtonClick}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={prefersReducedMotion ? false : { opacity: 0, rotate: -45, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, rotate: 45, scale: 0.7 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="inline-flex items-center justify-center"
                >
                  {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-2 text-[var(--ink-primary)] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-6 py-4 md:hidden"
          >
            <div className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-[var(--bg-surface)] font-semibold text-[var(--accent-rust)]'
                        : 'text-[var(--ink-secondary)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/onboarding"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 rounded-lg bg-[var(--accent-rust)] px-3 py-2 text-center text-sm font-semibold text-[var(--on-accent)]"
              >
                {hasOnboarded ? 'Update Profile & Gear' : 'Personalize My Plan'}
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-[1280px] px-6 py-8 md:px-10 md:py-10">
        {children}
      </main>

      <SpotlightTour />
      <ProfileSettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
};
