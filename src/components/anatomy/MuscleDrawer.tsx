import React, { useMemo, useRef, useState } from 'react';
import { BookOpen, Check, ChevronDown, ChevronUp, Dumbbell, Plus, X } from 'lucide-react';
import { MUSCLE_KNOWLEDGE } from '../../core/anatomy/muscleKnowledge';
import {
  filterExercisesForUser,
  getFreeExerciseImageUrl,
} from '../../core/exercises/exerciseCatalog';
import { useAtlas } from '../../state/AtlasContext';
import type { ExerciseRecord, InteractiveMuscleId } from '../../core/types/domain';
import { formatWeight, parseWeightToKg } from '../../core/units/units';
import {
  parseAndValidateNumericDraft,
  type NumericFieldSpec,
} from '../../core/units/numericValidation';
import { NumericField } from '../common/NumericField';

interface MuscleDrawerProps {
  muscleId: InteractiveMuscleId | null;
  onClose: () => void;
  onSelectMuscle: (id: InteractiveMuscleId) => void;
}

const QUICK_REPS_SPEC: NumericFieldSpec = {
  kind: 'integer',
  min: 1,
  max: 50,
  required: true,
  label: 'reps',
};

export const MuscleDrawer: React.FC<MuscleDrawerProps> = ({
  muscleId,
  onClose,
  onSelectMuscle,
}) => {
  const { profile, muscleStimulus, quickLogExerciseToday } = useAtlas();
  const [activeTab, setActiveTab] = useState<'train' | 'knowledge'>('train');
  const [search, setSearch] = useState('');
  const [expandedExId, setExpandedExId] = useState<string | null>(null);
  const [loggedFeedbackId, setLoggedFeedbackId] = useState<string | null>(null);
  const [quickRepsDraft, setQuickRepsDraft] = useState('10');
  const [quickLoadDraft, setQuickLoadDraft] = useState('20');
  const [repsError, setRepsError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const repsRef = useRef<HTMLInputElement>(null);
  const loadRef = useRef<HTMLInputElement>(null);

  const brief = muscleId ? MUSCLE_KNOWLEDGE[muscleId] : null;
  const stimulus = muscleId ? muscleStimulus[muscleId] : null;
  const unitLabel = profile.unitPreference === 'imperial' ? 'lb' : 'kg';

  const quickLoadSpec: NumericFieldSpec = useMemo(
    () => ({
      kind: 'decimal',
      min: 0,
      max: profile.unitPreference === 'imperial' ? 1100 : 500,
      required: true,
      label: 'load',
      unit: unitLabel,
    }),
    [profile.unitPreference, unitLabel],
  );

  const exercises = useMemo(() => {
    if (!muscleId) return [];
    return filterExercisesForUser(muscleId, profile.modality, profile.equipment, search).slice(0, 36);
  }, [muscleId, profile.modality, profile.equipment, search]);

  if (!muscleId || !brief) return null;

  const parsedLoadForLabel = parseAndValidateNumericDraft(quickLoadDraft, quickLoadSpec);
  const validLoadOrZero = parsedLoadForLabel.valid && parsedLoadForLabel.value !== undefined
    ? parsedLoadForLabel.value
    : 0;

  const handleQuickLog = async (ex: ExerciseRecord) => {
    const repsCheck = parseAndValidateNumericDraft(quickRepsDraft, QUICK_REPS_SPEC);
    if (!repsCheck.valid || repsCheck.value === undefined) {
      setRepsError(repsCheck.error);
      repsRef.current?.focus();
      return;
    }

    let loadDisplayValue = 0;
    if (ex.equipment !== 'bodyweight') {
      const loadCheck = parseAndValidateNumericDraft(quickLoadDraft, quickLoadSpec);
      if (!loadCheck.valid || loadCheck.value === undefined) {
        setLoadError(loadCheck.error);
        loadRef.current?.focus();
        return;
      }
      loadDisplayValue = loadCheck.value;
    }

    setRepsError(null);
    setLoadError(null);

    const loadKg =
      ex.equipment === 'bodyweight' ? 0 : parseWeightToKg(loadDisplayValue, profile.unitPreference);
    await quickLogExerciseToday({
      exerciseId: ex.id,
      exerciseName: ex.name,
      primaryMuscles: ex.primaryMuscles,
      secondaryMuscles: ex.secondaryMuscles,
      sets: [{ reps: repsCheck.value, weightKg: Math.round(loadKg * 10) / 10, rpe: 8 }],
    });
    setLoggedFeedbackId(ex.id);
    window.setTimeout(() => setLoggedFeedbackId(null), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/30 md:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label={`${brief.name} inspector`}
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      <aside className="relative z-10 flex max-h-[86vh] w-full flex-col rounded-t-2xl border-t border-[var(--border-strong)] bg-[var(--bg-elevated)] md:max-h-full md:w-[480px] md:rounded-none md:border-l md:border-t-0">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] px-6 py-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
              {brief.name}
            </h2>
            <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">
              {brief.scientificName} · {brief.region}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="font-mono-tabular rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--ink-primary)]">
                {stimulus?.weeklySets ?? 0} logged sets / wk
              </span>
              <span className="font-mono-tabular rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--accent-green)]">
                Target: {brief.weeklySetTarget}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close muscle inspector"
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[var(--border-hairline)] px-6">
          <button
            type="button"
            onClick={() => setActiveTab('train')}
            className={`inline-flex items-center gap-2 border-b-2 px-1 py-3 text-sm font-semibold transition-colors ${
              activeTab === 'train'
                ? 'border-[var(--accent-rust)] text-[var(--accent-rust)]'
                : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Dumbbell className="h-4 w-4" />
            Train This Muscle ({exercises.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('knowledge')}
            className={`ml-6 inline-flex items-center gap-2 border-b-2 px-1 py-3 text-sm font-semibold transition-colors ${
              activeTab === 'knowledge'
                ? 'border-[var(--accent-rust)] text-[var(--accent-rust)]'
                : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Knowledge & Anatomy
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {activeTab === 'train' ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="muscle-exercise-search"
                  className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
                >
                  Filter matching exercises ({profile.modality.replace(/_/g, ' ')})
                </label>
                <input
                  id="muscle-exercise-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name or equipment"
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-base text-[var(--ink-primary)] focus:border-[var(--accent-rust)] sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
                <NumericField
                  ref={repsRef}
                  id="drawer-quick-reps"
                  label="Quick-log reps"
                  kind="integer"
                  compact
                  required
                  enterKeyHint="next"
                  labelClassName="block text-xs font-medium text-[var(--ink-secondary)]"
                  inputClassName="mt-1 !rounded-md"
                  value={quickRepsDraft}
                  error={repsError}
                  onChange={(raw) => {
                    setQuickRepsDraft(raw);
                    if (repsError && parseAndValidateNumericDraft(raw, QUICK_REPS_SPEC).valid) {
                      setRepsError(null);
                    }
                  }}
                  onBlur={() => {
                    const res = parseAndValidateNumericDraft(quickRepsDraft, QUICK_REPS_SPEC);
                    setRepsError(res.valid ? null : res.error);
                  }}
                />
                <NumericField
                  ref={loadRef}
                  id="drawer-quick-load"
                  label={`Quick-log load (${unitLabel})`}
                  kind="decimal"
                  compact
                  required
                  enterKeyHint="done"
                  labelClassName="block text-xs font-medium text-[var(--ink-secondary)]"
                  inputClassName="mt-1 !rounded-md"
                  value={quickLoadDraft}
                  error={loadError}
                  onChange={(raw) => {
                    setQuickLoadDraft(raw);
                    if (loadError && parseAndValidateNumericDraft(raw, quickLoadSpec).valid) {
                      setLoadError(null);
                    }
                  }}
                  onBlur={() => {
                    const res = parseAndValidateNumericDraft(quickLoadDraft, quickLoadSpec);
                    setLoadError(res.valid ? null : res.error);
                  }}
                />
              </div>

              {exercises.length === 0 ? (
                <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--ink-secondary)]">
                  No exercises match your current equipment filter and search term. Try switching modality in Onboarding or clearing the search box.
                </p>
              ) : (
                <ul className="flex flex-col divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                  {exercises.map((ex) => {
                    const isOpen = expandedExId === ex.id;
                    const isPrimary = ex.primaryMuscles.includes(muscleId);
                    const justLogged = loggedFeedbackId === ex.id;
                    const img0 = getFreeExerciseImageUrl(ex.images[0]);

                    return (
                      <li key={ex.id} className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                                {ex.name}
                              </h3>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                                  isPrimary
                                    ? 'bg-[var(--accent-rust)] text-[var(--on-accent)]'
                                    : 'bg-[var(--accent-green-soft)] text-[var(--accent-green)]'
                                }`}
                              >
                                {isPrimary ? 'Primary' : 'Secondary'}
                              </span>
                            </div>
                            <p className="font-mono-tabular mt-1 text-xs capitalize text-[var(--ink-secondary)]">
                              {ex.equipment} · {ex.mechanic ?? 'isolation'} · {ex.level}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleQuickLog(ex)}
                              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                justLogged
                                  ? 'bg-[var(--accent-green)] text-[var(--on-accent)]'
                                  : 'bg-[var(--accent-rust)] text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)]'
                              }`}
                            >
                              {justLogged ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                              {justLogged ? 'Logged' : 'Log Set'}
                            </button>
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-label={`Toggle instructions for ${ex.name}`}
                              onClick={() => setExpandedExId(isOpen ? null : ex.id)}
                              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                            >
                              {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="mt-3 space-y-3 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--ink-secondary)]">
                            {img0 && (
                              <div className="overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                                <img
                                  src={img0}
                                  alt={`${ex.name} form reference`}
                                  loading="lazy"
                                  className="h-40 w-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                />
                              </div>
                            )}
                            <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed">
                              {ex.instructions.map((step, i) => (
                                <li key={i}>{step}</li>
                              ))}
                            </ol>
                            <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                              Source: Public Domain Free Exercise DB ({formatWeight(parseWeightToKg(validLoadOrZero, profile.unitPreference), profile.unitPreference).label} quick-log preset)
                            </p>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : (
            <div className="space-y-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              <section>
                <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  Anatomical Function
                </h3>
                <p className="mt-1">{brief.functionSummary}</p>
              </section>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <div>
                  <span className="block text-xs font-medium text-[var(--ink-muted)]">
                    Movement Pattern
                  </span>
                  <span className="mt-0.5 block font-semibold text-[var(--ink-primary)]">
                    {brief.movementPattern}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-medium text-[var(--ink-muted)]">
                    Recovery Window
                  </span>
                  <span className="font-mono-tabular mt-0.5 block font-semibold text-[var(--ink-primary)]">
                    {brief.recoveryHours}
                  </span>
                </div>
              </div>

              <section>
                <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  Execution Cue
                </h3>
                <p className="mt-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 text-[var(--ink-primary)]">
                  {brief.formCue}
                </p>
              </section>

              <section>
                <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  Synergists & Antagonists
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {brief.synergists.map((syn) => (
                    <button
                      key={syn}
                      type="button"
                      onClick={() => onSelectMuscle(syn)}
                      className="rounded-full border border-[var(--accent-green)] bg-[var(--accent-green-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-green)]"
                    >
                      Synergist: {MUSCLE_KNOWLEDGE[syn]?.name ?? syn}
                    </button>
                  ))}
                  {brief.antagonists.map((ant) => (
                    <button
                      key={ant}
                      type="button"
                      onClick={() => onSelectMuscle(ant)}
                      className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    >
                      Antagonist: {MUSCLE_KNOWLEDGE[ant]?.name ?? ant}
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
