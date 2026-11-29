import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';
import {
  cmToFeetInches,
  feetInchesToCm,
  formatHeight,
  formatWeight,
  parseWeightToKg,
} from '../../core/units/units';
import {
  buildParametricPhysiquePaths,
  getBaselineParams,
  projectPhysiqueParams,
} from '../../core/physique/parametricRig';
import { PhysiqueFigureSvg } from '../physique/PhysiqueFigureSvg';
import type {
  CuisineStyle,
  DietaryPattern,
  EquipmentItem,
  PhysiqueBaseline,
  PhysiqueGoal,
  TrainingModality,
  UserProfile,
} from '../../core/types/domain';

const BASELINE_OPTIONS: Array<{ id: PhysiqueBaseline; label: string; detail: string }> = [
  { id: 'lean_slender', label: 'Lean / Slender', detail: 'Light frame, lower muscle mass and body fat' },
  { id: 'average_untrained', label: 'Average / Untrained', detail: 'Balanced frame, starting strength foundation' },
  { id: 'athletic_active', label: 'Athletic / Active', detail: 'Noticeable baseline tone and regular movement' },
  { id: 'broad_higher_bf', label: 'Broad / Higher Body Fat', detail: 'Solid frame carrying extra adipose tissue' },
  { id: 'muscular', label: 'Muscular', detail: 'Established muscle density and training history' },
];

const GOAL_OPTIONS: Array<{ id: PhysiqueGoal; label: string; detail: string }> = [
  { id: 'fat_loss', label: 'Lean & Defined (Fat Loss)', detail: '0.5% to 0.7% body weight/week lean-mass-sparing deficit' },
  { id: 'recomposition', label: 'Athletic Recomposition', detail: 'Slight deficit or maintenance with progressive overload' },
  { id: 'lean_hypertrophy', label: 'Lean Hypertrophy (Muscle Gain)', detail: 'Conservative +250 to +400 kcal surplus for lean tissue' },
  { id: 'strength_power', label: 'Strength & Power', detail: 'Lower-rep neural force output and compound progression' },
  { id: 'endurance', label: 'Endurance & Conditioning', detail: 'Aerobic Zone-2 base, intervals, and work capacity' },
];

const MODALITY_OPTIONS: Array<{ id: TrainingModality; label: string; detail: string; defaults: EquipmentItem[] }> = [
  {
    id: 'commercial_gym',
    label: 'Full Commercial Gym',
    detail: 'Barbells, dumbbells, cables, and machines',
    defaults: ['barbell', 'dumbbell', 'cable', 'machine', 'bodyweight'],
  },
  {
    id: 'home_dumbbells',
    label: 'Home Dumbbells / Bench / Bands',
    detail: 'Compact free-weight setup at home',
    defaults: ['dumbbell', 'bench', 'bands', 'kettlebells', 'bodyweight'],
  },
  {
    id: 'calisthenics',
    label: 'Pure Bodyweight / Calisthenics',
    detail: 'Pull-up bar, dip bars, rings, and floor progressions',
    defaults: ['bodyweight', 'pull_up_bar', 'dip_bars', 'bands'],
  },
  {
    id: 'cardio',
    label: 'Cardio & Running / Cycling',
    detail: 'Zone-2 endurance, intervals, and core durability',
    defaults: ['bodyweight', 'cardio_machine'],
  },
  {
    id: 'hybrid',
    label: 'Hybrid Strength + Conditioning',
    detail: 'Balanced lifting paired with aerobic capacity',
    defaults: ['barbell', 'dumbbell', 'kettlebells', 'bodyweight', 'bands'],
  },
];

const EQUIPMENT_CHOICES: Array<{ id: EquipmentItem; label: string }> = [
  { id: 'barbell', label: 'Barbell & Rack' },
  { id: 'dumbbell', label: 'Dumbbells' },
  { id: 'kettlebells', label: 'Kettlebells' },
  { id: 'cable', label: 'Cable Stack' },
  { id: 'machine', label: 'Gym Machines' },
  { id: 'bench', label: 'Adjustable Bench' },
  { id: 'pull_up_bar', label: 'Pull-Up Bar' },
  { id: 'dip_bars', label: 'Dip Bars / Rings' },
  { id: 'bands', label: 'Resistance Bands' },
  { id: 'cardio_machine', label: 'Treadmill / Bike' },
];

export const OnboardingWizard: React.FC = () => {
  const { profile, appMode, updateProfile, enterDemoMode } = useAtlas();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<UserProfile>(() => ({
    ...profile,
    name: appMode === 'demo' ? 'Athlete' : profile.name,
  }));

  const totalSteps = 5;
  const progressPct = (step / totalSteps) * 100;

  const weightDisplay = formatWeight(draft.weightKg, draft.unitPreference);
  const { feet, inches } = cmToFeetInches(draft.heightCm);

  const biometrics = useMemo(
    () => ({
      heightCm: draft.heightCm,
      weightKg: draft.weightKg,
      bodyFatPercent: draft.bodyFatPercent,
    }),
    [draft.heightCm, draft.weightKg, draft.bodyFatPercent],
  );

  // Real-time anatomical figure preview updating on biometrics, baseline & goal
  const livePreviewBaseParams = useMemo(
    () => getBaselineParams(draft.baselinePhysique, biometrics),
    [draft.baselinePhysique, biometrics],
  );
  const livePreviewActiveParams = useMemo(
    () =>
      step >= 3
        ? projectPhysiqueParams(
            draft.baselinePhysique,
            draft.goal,
            draft.modality,
            12,
            85,
            0,
            0,
            biometrics,
          )
        : livePreviewBaseParams,
    [step, draft.baselinePhysique, draft.goal, draft.modality, biometrics, livePreviewBaseParams],
  );
  const livePreviewBaseRig = useMemo(
    () => buildParametricPhysiquePaths(draft.sex, livePreviewBaseParams, livePreviewBaseParams),
    [draft.sex, livePreviewBaseParams],
  );
  const livePreviewRig = useMemo(
    () => buildParametricPhysiquePaths(draft.sex, livePreviewActiveParams, livePreviewBaseParams),
    [draft.sex, livePreviewActiveParams, livePreviewBaseParams],
  );

  const handleUnitSwitch = (unit: 'metric' | 'imperial') => {
    setDraft((prev) => ({ ...prev, unitPreference: unit }));
  };

  const toggleEquipment = (item: EquipmentItem) => {
    setDraft((prev) => {
      const exists = prev.equipment.includes(item);
      const next = exists
        ? prev.equipment.filter((x) => x !== item)
        : [...prev.equipment, item];
      if (!next.includes('bodyweight')) next.push('bodyweight');
      return { ...prev, equipment: next };
    });
  };

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile(draft, true, true);
    navigate('/');
  };

  const handleSwitchToDemo = () => {
    enterDemoMode(true);
    navigate('/');
  };

  const showLivePreviewRail = step <= 3;

  return (
    <div className="mx-auto max-w-5xl py-4">
      {/* Hairline Progress Bar + Subtle Demo Escape Hatch */}
      <div className="mb-7">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--ink-secondary)]">
          <span>Step {step} of {totalSteps}</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleSwitchToDemo}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-green)] hover:underline"
            >
              <Sparkles className="h-3 w-3" />
              Explore with Demo Data instead
            </button>
            <span className="font-mono-tabular">{Math.round(progressPct)}% complete</span>
          </div>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
          <div
            className="h-full bg-[var(--accent-rust)] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className={`grid gap-6 ${showLivePreviewRail ? 'lg:grid-cols-12' : ''}`}>
        <form
          onSubmit={handleFinish}
          className={`rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 md:p-8 ${
            showLivePreviewRail ? 'lg:col-span-8' : ''
          }`}
        >
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[var(--ink-primary)] md:text-3xl">
                    Biometrics & Baseline
                  </h1>
                  <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                    Values are persisted internally in SI units (kg and cm) so toggling units never introduces drift.
                  </p>
                </div>
                <div
                  role="group"
                  aria-label="Measurement unit preference"
                  className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5"
                >
                  {(['metric', 'imperial'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => handleUnitSwitch(u)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                        draft.unitPreference === u
                          ? 'bg-[var(--accent-rust)] text-[var(--on-accent)]'
                          : 'text-[var(--ink-secondary)]'
                      }`}
                    >
                      {u === 'metric' ? 'Metric (kg / cm)' : 'Imperial (lb / ft)'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-name" className="block text-sm font-medium text-[var(--ink-primary)]">
                    First name or label
                  </label>
                  <input
                    id="ob-name"
                    type="text"
                    required
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                  />
                </div>

                <div>
                  <label htmlFor="ob-age" className="block text-sm font-medium text-[var(--ink-primary)]">
                    Age (years)
                  </label>
                  <input
                    id="ob-age"
                    type="number"
                    min={16}
                    max={90}
                    required
                    value={draft.age}
                    onChange={(e) => setDraft({ ...draft, age: Math.max(16, Number(e.target.value) || 16) })}
                    className="font-mono-tabular mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                  />
                </div>

                <div>
                  <span className="block text-sm font-medium text-[var(--ink-primary)]">
                    Biological sex & anatomy figure
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {(['male', 'female'] as const).map((sex) => (
                      <button
                        key={sex}
                        type="button"
                        onClick={() => setDraft({ ...draft, sex })}
                        className={`rounded-lg border px-3 py-2.5 text-sm font-semibold capitalize transition-colors ${
                          draft.sex === sex
                            ? 'border-[var(--accent-rust)] bg-[var(--accent-rust)] text-[var(--on-accent)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]'
                        }`}
                      >
                        {sex}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="ob-weight" className="block text-sm font-medium text-[var(--ink-primary)]">
                    Current weight ({weightDisplay.unit})
                  </label>
                  <input
                    id="ob-weight"
                    type="number"
                    min={30}
                    max={450}
                    step={0.1}
                    required
                    value={weightDisplay.value}
                    onChange={(e) => {
                      const raw = Number(e.target.value);
                      if (raw > 0) {
                        setDraft({ ...draft, weightKg: parseWeightToKg(raw, draft.unitPreference) });
                      }
                    }}
                    className="font-mono-tabular mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                  />
                </div>

                {draft.unitPreference === 'metric' ? (
                  <div>
                    <label htmlFor="ob-height-cm" className="block text-sm font-medium text-[var(--ink-primary)]">
                      Height (cm)
                    </label>
                    <input
                      id="ob-height-cm"
                      type="number"
                      min={120}
                      max={230}
                      required
                      value={Math.round(draft.heightCm)}
                      onChange={(e) => setDraft({ ...draft, heightCm: Math.max(120, Number(e.target.value) || 120) })}
                      className="font-mono-tabular mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="ob-height-ft" className="block text-sm font-medium text-[var(--ink-primary)]">
                        Height (ft)
                      </label>
                      <input
                        id="ob-height-ft"
                        type="number"
                        min={4}
                        max={7}
                        value={feet}
                        onChange={(e) => setDraft({ ...draft, heightCm: feetInchesToCm(Number(e.target.value), inches) })}
                        className="font-mono-tabular mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                      />
                    </div>
                    <div>
                      <label htmlFor="ob-height-in" className="block text-sm font-medium text-[var(--ink-primary)]">
                        Height (in)
                      </label>
                      <input
                        id="ob-height-in"
                        type="number"
                        min={0}
                        max={11}
                        value={inches}
                        onChange={(e) => setDraft({ ...draft, heightCm: feetInchesToCm(feet, Number(e.target.value)) })}
                        className="font-mono-tabular mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="ob-activity" className="block text-sm font-medium text-[var(--ink-primary)]">
                    Baseline daily activity
                  </label>
                  <select
                    id="ob-activity"
                    value={draft.activityMultiplier}
                    onChange={(e) => setDraft({ ...draft, activityMultiplier: Number(e.target.value) })}
                    className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                  >
                    <option value={1.25}>Sedentary desk job (1.25x)</option>
                    <option value={1.45}>Lightly active + 3 sessions/wk (1.45x)</option>
                    <option value={1.55}>Moderately active + 4 sessions/wk (1.55x)</option>
                    <option value={1.72}>Very active + 5 to 6 sessions/wk (1.72x)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-bf" className="block text-sm font-medium text-[var(--ink-primary)]">
                    Optional body fat (%)
                  </label>
                  <input
                    id="ob-bf"
                    type="number"
                    min={5}
                    max={55}
                    value={draft.bodyFatPercent ?? ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        bodyFatPercent: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="font-mono-tabular mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                  />
                </div>
                <div className="flex items-end">
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[var(--ink-primary)]">
                    <input
                      type="checkbox"
                      checked={Boolean(draft.bodyFatMeasured)}
                      onChange={(e) => setDraft({ ...draft, bodyFatMeasured: e.target.checked })}
                      className="h-4 w-4 accent-[var(--accent-rust)]"
                    />
                    <span>Measured via DEXA / skinfold (use Katch-McArdle)</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[var(--ink-primary)] md:text-3xl">
                  Current Physique Baseline
                </h1>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  Select the silhouette closest to your starting composition to calibrate your Week 0 vector rig.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {BASELINE_OPTIONS.map((opt) => {
                  const params = getBaselineParams(opt.id);
                  const rig = buildParametricPhysiquePaths(draft.sex, params, params);
                  const active = draft.baselinePhysique === opt.id;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraft({ ...draft, baselinePhysique: opt.id })}
                      className={`flex flex-col items-center rounded-xl border p-4 text-left transition-colors ${
                        active
                          ? 'border-[var(--accent-rust)] bg-[var(--bg-surface)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <PhysiqueFigureSvg
                        rig={rig}
                        className="h-44 w-28"
                        ariaLabel={`${draft.sex} ${opt.label} silhouette`}
                      />
                      <span className="mt-2 w-full font-semibold text-[var(--ink-primary)]">
                        {opt.label}
                      </span>
                      <span className="mt-0.5 w-full text-xs text-[var(--ink-secondary)]">
                        {opt.detail}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[var(--ink-primary)] md:text-3xl">
                  Target Physique Goal
                </h1>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  Determines your energy balance target, protein floor, and realistic weekly adaptation trajectory.
                </p>
              </div>

              <div className="space-y-3">
                {GOAL_OPTIONS.map((opt) => {
                  const active = draft.goal === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraft({ ...draft, goal: opt.id })}
                      className={`flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-colors ${
                        active
                          ? 'border-[var(--accent-rust)] bg-[var(--bg-surface)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div>
                        <span className="block font-semibold text-[var(--ink-primary)]">{opt.label}</span>
                        <span className="mt-0.5 block text-sm text-[var(--ink-secondary)]">{opt.detail}</span>
                      </div>
                      {active && (
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-rust)] text-[var(--on-accent)]">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[var(--ink-primary)] md:text-3xl">
                  Equipment & Training Modality
                </h1>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  Every prescribed workout and Muscle Drawer exercise filters strictly to equipment you own.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {MODALITY_OPTIONS.map((opt) => {
                  const active = draft.modality === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          modality: opt.id,
                          equipment: opt.defaults,
                        })
                      }
                      className={`rounded-xl border p-4 text-left transition-colors ${
                        active
                          ? 'border-[var(--accent-rust)] bg-[var(--bg-surface)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]'
                      }`}
                    >
                      <span className="block font-semibold text-[var(--ink-primary)]">{opt.label}</span>
                      <span className="mt-0.5 block text-xs text-[var(--ink-secondary)]">{opt.detail}</span>
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor="ob-days" className="block text-sm font-medium text-[var(--ink-primary)]">
                  Weekly training days: <span className="font-mono-tabular font-semibold">{draft.daysPerWeek} days / week</span>
                </label>
                <input
                  id="ob-days"
                  type="range"
                  min={2}
                  max={6}
                  step={1}
                  value={draft.daysPerWeek}
                  onChange={(e) => setDraft({ ...draft, daysPerWeek: Number(e.target.value) })}
                  className="mt-2 w-full accent-[var(--accent-rust)]"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-[var(--ink-primary)]">
                  Available equipment
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {EQUIPMENT_CHOICES.map((eq) => {
                    const selected = draft.equipment.includes(eq.id);
                    return (
                      <button
                        key={eq.id}
                        type="button"
                        onClick={() => toggleEquipment(eq.id)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-[var(--accent-green)] bg-[var(--accent-green-soft)] text-[var(--accent-green)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
                        }`}
                      >
                        {eq.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[var(--ink-primary)] md:text-3xl">
                  Dietary Preferences & Regional Cuisine
                </h1>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  Generates practical meal menus tailored to your macro targets and food traditions.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-cuisine" className="block text-sm font-medium text-[var(--ink-primary)]">
                    Regional cuisine style
                  </label>
                  <select
                    id="ob-cuisine"
                    value={draft.cuisineStyle}
                    onChange={(e) => setDraft({ ...draft, cuisineStyle: e.target.value as CuisineStyle })}
                    className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                  >
                    <option value="indian_south_asian">Indian & South Asian</option>
                    <option value="mediterranean">Mediterranean</option>
                    <option value="western">Western / Classic</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ob-diet-pattern" className="block text-sm font-medium text-[var(--ink-primary)]">
                    Dietary pattern
                  </label>
                  <select
                    id="ob-diet-pattern"
                    value={draft.dietaryPattern}
                    onChange={(e) => setDraft({ ...draft, dietaryPattern: e.target.value as DietaryPattern })}
                    className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                  >
                    <option value="omnivore">Omnivore</option>
                    <option value="vegetarian">Vegetarian</option>
                    <option value="eggetarian">Eggetarian</option>
                    <option value="vegan">Vegan</option>
                    <option value="pescatarian">Pescatarian</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ob-meals" className="block text-sm font-medium text-[var(--ink-primary)]">
                    Meals per day
                  </label>
                  <select
                    id="ob-meals"
                    value={draft.mealsPerDay}
                    onChange={(e) => setDraft({ ...draft, mealsPerDay: Number(e.target.value) })}
                    className="font-mono-tabular mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                  >
                    <option value={3}>3 meals / day</option>
                    <option value={4}>4 meals / day</option>
                    <option value={5}>5 meals / day</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ob-allergies" className="block text-sm font-medium text-[var(--ink-primary)]">
                    Allergies / exclusions (comma separated)
                  </label>
                  <input
                    id="ob-allergies"
                    type="text"
                    value={draft.allergies.join(', ')}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        allergies: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Footer Controls */}
          <div className="mt-8 flex items-center justify-between border-t border-[var(--border-hairline)] pt-5">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 text-sm font-semibold text-[var(--ink-primary)] disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            {step < totalSteps ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(totalSteps, s + 1))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-rust)] px-5 py-2 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)]"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-rust)] px-5 py-2 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)]"
              >
                <Check className="h-4 w-4" />
                Generate My Plan
              </button>
            )}
          </div>
        </form>

        {/* Live Parametric Figure Preview Rail (Steps 1 to 3) */}
        {showLivePreviewRail && (
          <aside className="flex flex-col items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
            <div className="w-full text-center">
              <span className="font-mono-tabular text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
                {step >= 3 ? 'Week 12 Target Preview' : 'Live Day-1 Proportion Preview'}
              </span>
              <p className="font-mono-tabular mt-1 text-xs text-[var(--ink-secondary)]">
                {draft.sex === 'male' ? 'Male' : 'Female'} · {formatHeight(draft.heightCm, draft.unitPreference)} ·{' '}
                {weightDisplay.label}
              </p>
            </div>

            <PhysiqueFigureSvg
              rig={livePreviewRig}
              baselineRig={livePreviewBaseRig}
              showGhostOverlay={step >= 3}
              className="my-3 h-[320px] w-full max-w-[230px]"
              ariaLabel="Live parametric onboarding physique preview"
            />

            <p className="text-center text-xs text-[var(--ink-muted)]">
              Updates live as you adjust height, weight, sex, baseline physique, and goal.
            </p>
          </aside>
        )}
      </div>
    </div>
  );
};
