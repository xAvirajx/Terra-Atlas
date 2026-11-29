import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Download, HelpCircle, RefreshCw, Sliders, Trash2, Upload, X } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';
import { exportAtlasJson, importAtlasJson } from '../../core/storage/db';

interface ProfileSettingsDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const ProfileSettingsDrawer: React.FC<ProfileSettingsDrawerProps> = ({ open, onClose }) => {
  const {
    appMode,
    profile,
    logs,
    enterDemoMode,
    replaceAllData,
    resetToWelcome,
    startTour,
  } = useAtlas();
  const navigate = useNavigate();
  const [notice, setNotice] = useState<string | null>(null);

  if (!open) return null;

  const todayIso = new Date().toISOString().slice(0, 10);

  const handleExport = async () => {
    const json = await exportAtlasJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `terra-atlas-backup-${todayIso}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('Local JSON backup exported.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = await importAtlasJson(text);
      await replaceAllData(imported.profile, imported.logs);
      setNotice('Backup imported and activated.');
    } catch {
      setNotice('Invalid JSON backup file.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/30 md:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label="Profile and local data settings"
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      <aside className="relative z-10 flex max-h-[88vh] w-full flex-col rounded-t-2xl border-t border-[var(--border-strong)] bg-[var(--bg-elevated)] md:max-h-full md:w-[420px] md:rounded-none md:border-l md:border-t-0">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-6 py-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
              Profile & Data Settings
            </h2>
            <p className="font-mono-tabular mt-0.5 text-xs text-[var(--ink-muted)]">
              Mode: {appMode.toUpperCase()} · {logs.length} logged days
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings drawer"
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Active Profile Summary */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <span className="block text-xs font-medium text-[var(--ink-muted)]">Active Profile</span>
            <p className="font-display mt-1 text-lg font-semibold text-[var(--ink-primary)]">
              {profile.name}
            </p>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              {profile.goal.replace(/_/g, ' ')} · {profile.modality.replace(/_/g, ' ')} ·{' '}
              {profile.daysPerWeek} days/wk
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/onboarding');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-rust)] px-3.5 py-2 text-xs font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)]"
              >
                <Sliders className="h-3.5 w-3.5" />
                {appMode === 'demo' ? 'Enter My Own Details' : 'Edit Profile & Equipment'}
              </button>

              {appMode !== 'demo' && (
                <button
                  type="button"
                  onClick={() => {
                    enterDemoMode(false);
                    onClose();
                    navigate('/');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
                >
                  <Compass className="h-3.5 w-3.5" />
                  Switch to Demo Mode
                </button>
              )}
            </div>
          </div>

          {/* Walkthrough Replay */}
          <div className="space-y-2">
            <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
              Interactive Guide
            </h3>
            <button
              type="button"
              onClick={() => {
                onClose();
                startTour(0);
              }}
              className="flex w-full items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-left text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--accent-rust)]"
            >
              <span className="inline-flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-[var(--accent-rust)]" />
                Replay 6-Step Guided Tour
              </span>
              <RefreshCw className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
            </button>
          </div>

          {/* Local JSON Backup & Restore */}
          <div className="space-y-2">
            <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
              Local Backup & Privacy
            </h3>
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              All biometrics, meal swaps, and training logs are stored privately in your browser (IndexedDB + localStorage) with zero cloud transmission.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent-rust)]"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </button>
              <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent-rust)]">
                <Upload className="h-3.5 w-3.5" />
                Import JSON
                <input type="file" accept="application/json" onChange={handleImport} className="sr-only" />
              </label>
            </div>
          </div>

          {/* Reset */}
          <div className="border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={async () => {
                await resetToWelcome();
                onClose();
                navigate('/');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-secondary)] hover:border-[var(--accent-rust)] hover:text-[var(--accent-rust)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Reset Local Data & Show Welcome Choice
            </button>
          </div>

          {notice && (
            <p role="status" className="rounded-lg border border-[var(--accent-green)] bg-[var(--accent-green-soft)] px-3.5 py-2 text-xs font-medium text-[var(--accent-green)]">
              {notice}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
};
