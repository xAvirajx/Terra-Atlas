import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type {
  DailyLogEntry,
  InteractiveMuscleId,
  LoggedExerciseEntry,
  MuscleStimulusSummary,
  UserProfile,
} from '../core/types/domain';
import {
  clearAllStoredProfileAndLogs,
  loadAppMode,
  loadDailyLogs,
  loadMealSelections,
  loadThemePreference,
  loadTourCompleted,
  loadUserProfile,
  saveAppMode,
  saveDailyLogs,
  saveMealSelections,
  saveThemePreference,
  saveTourCompleted,
  saveUserProfile,
  type AppMode,
} from '../core/storage/db';
import { buildDemoLogs, DEMO_PROFILE } from '../core/storage/demoData';
import { computeNutritionPlan, type NutritionPlan } from '../core/nutrition/nutritionEngine';
import {
  generateRegionalMealPlan,
  type MealBlueprint,
  type MealSlotKey,
} from '../core/nutrition/mealPlanner';
import { generateTrainingJourney, type TrainingJourneyPlan } from '../core/training/trainingEngine';
import { computeMuscleStimulus } from '../core/physiology/stimulusTracker';

export const DEFAULT_GUEST_PROFILE: UserProfile = {
  name: 'Athlete',
  age: 28,
  sex: 'male',
  heightCm: 176,
  weightKg: 74,
  bodyFatPercent: 18,
  bodyFatMeasured: false,
  activityMultiplier: 1.55,
  baselinePhysique: 'average_untrained',
  goal: 'recomposition',
  modality: 'commercial_gym',
  equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'bodyweight'],
  daysPerWeek: 4,
  cuisineStyle: 'indian_south_asian',
  dietaryPattern: 'omnivore',
  mealsPerDay: 4,
  allergies: [],
  unitPreference: 'metric',
  createdAtIso: new Date().toISOString(),
};

export interface ThemeToggleOrigin {
  x: number;
  y: number;
}

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

interface AtlasContextValue {
  isReady: boolean;
  appMode: AppMode;
  hasOnboarded: boolean;
  profile: UserProfile;
  logs: DailyLogEntry[];
  theme: 'light' | 'dark';
  nutritionPlan: NutritionPlan;
  mealPlan: MealBlueprint[];
  mealSelections: Partial<Record<MealSlotKey, number>>;
  trainingJourney: TrainingJourneyPlan;
  muscleStimulus: Record<InteractiveMuscleId, MuscleStimulusSummary>;
  isTourOpen: boolean;
  tourStep: number;
  tourCompleted: boolean;
  toggleTheme: (origin?: ThemeToggleOrigin) => void;
  updateProfile: (next: UserProfile, markOnboarded?: boolean, openTourIfFirst?: boolean) => Promise<void>;
  addOrUpdateDailyLog: (entry: DailyLogEntry) => Promise<void>;
  quickLogWeightToday: (weightKg: number) => Promise<void>;
  quickLogExerciseToday: (entry: LoggedExerciseEntry) => Promise<void>;
  replaceAllData: (nextProfile: UserProfile | null, nextLogs: DailyLogEntry[]) => Promise<void>;
  enterDemoMode: (openTour?: boolean) => void;
  resetToWelcome: () => Promise<void>;
  swapMealSlot: (slotKey: MealSlotKey) => void;
  startTour: (step?: number) => void;
  setTourStep: (step: number) => void;
  closeTour: (markCompleted?: boolean) => void;
}

const AtlasContext = createContext<AtlasContextValue | null>(null);

function applyThemeToDocument(nextTheme: 'light' | 'dark'): void {
  document.documentElement.setAttribute('data-theme', nextTheme);
  document.documentElement.style.colorScheme = nextTheme;
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', nextTheme === 'dark' ? '#171512' : '#F4F1EA');
  }
}

export function AtlasProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [appMode, setAppMode] = useState<AppMode>('welcome');
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_GUEST_PROFILE);
  const [logs, setLogs] = useState<DailyLogEntry[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadThemePreference());
  const [mealSelections, setMealSelections] = useState<Partial<Record<MealSlotKey, number>>>(() =>
    loadMealSelections(),
  );
  const [tourCompleted, setTourCompleted] = useState<boolean>(() => loadTourCompleted());
  const [isTourOpen, setIsTourOpen] = useState<boolean>(false);
  const [tourStep, setTourStep] = useState<number>(0);
  const themeFallbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    applyThemeToDocument(theme);
    saveThemePreference(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (themeFallbackTimerRef.current !== null) {
        window.clearTimeout(themeFallbackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const savedMode = loadAppMode();
      const [savedProfile, savedLogs] = await Promise.all([loadUserProfile(), loadDailyLogs()]);
      if (!active) return;

      if (savedProfile) {
        setProfile(savedProfile);
        setHasOnboarded(true);
        setLogs(savedLogs);
        setAppMode(savedMode === 'demo' ? 'demo' : 'personal');
        saveAppMode(savedMode === 'demo' ? 'demo' : 'personal');
      } else if (savedMode === 'demo') {
        setProfile(DEMO_PROFILE);
        setLogs(buildDemoLogs());
        setHasOnboarded(false);
        setAppMode('demo');
      } else {
        setProfile(DEFAULT_GUEST_PROFILE);
        setLogs([]);
        setHasOnboarded(false);
        setAppMode('welcome');
      }

      setIsReady(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = (origin?: ThemeToggleOrigin) => {
    const nextTheme: 'light' | 'dark' = theme === 'light' ? 'dark' : 'light';
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setTheme(nextTheme);
      applyThemeToDocument(nextTheme);
      return;
    }

    const doc = document as DocumentWithViewTransition;
    if (typeof doc.startViewTransition === 'function') {
      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? 28;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      try {
        const transition = doc.startViewTransition(() => {
          flushSync(() => {
            setTheme(nextTheme);
          });
          applyThemeToDocument(nextTheme);
        });

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${maxRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 420,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              },
            );
          })
          .catch(() => {
            // Transition skipped or interrupted; DOM already reflects nextTheme
          });
        return;
      } catch {
        // Fall through to CSS class transition fallback
      }
    }

    // Scoped temporary class fallback (removed after 450ms so SVG hover physics stay fast) (L-011)
    if (themeFallbackTimerRef.current !== null) {
      window.clearTimeout(themeFallbackTimerRef.current);
    }
    document.documentElement.classList.add('theme-transitioning');
    setTheme(nextTheme);
    applyThemeToDocument(nextTheme);
    themeFallbackTimerRef.current = window.setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning');
      themeFallbackTimerRef.current = null;
    }, 450);
  };

  const enterDemoMode = (openTour = true) => {
    setProfile(DEMO_PROFILE);
    setLogs(buildDemoLogs());
    setAppMode('demo');
    saveAppMode('demo');
    if (openTour) {
      setTourStep(0);
      setIsTourOpen(true);
    }
  };

  const updateProfile = async (
    next: UserProfile,
    markOnboarded = true,
    openTourIfFirst = false,
  ) => {
    const switchingFromDemo = appMode === 'demo';
    setProfile(next);
    if (markOnboarded) {
      setHasOnboarded(true);
      setAppMode('personal');
      saveAppMode('personal');
    }
    if (switchingFromDemo) {
      const savedPersonalLogs = await loadDailyLogs();
      setLogs(savedPersonalLogs);
    }
    await saveUserProfile(next);
    if (openTourIfFirst && !tourCompleted) {
      setTourStep(0);
      setIsTourOpen(true);
    }
  };

  const addOrUpdateDailyLog = async (entry: DailyLogEntry) => {
    const nextLogs = [...logs];
    const idx = nextLogs.findIndex((l) => l.dateIso === entry.dateIso);
    if (idx >= 0) {
      nextLogs[idx] = entry;
    } else {
      nextLogs.push(entry);
    }
    nextLogs.sort((a, b) => b.dateIso.localeCompare(a.dateIso));
    setLogs(nextLogs);
    if (appMode !== 'demo') {
      await saveDailyLogs(nextLogs);
    }
  };

  const quickLogWeightToday = async (weightKg: number) => {
    const cleanKg = Math.round(weightKg * 10) / 10;
    const todayIso = new Date().toISOString().slice(0, 10);
    const existing = logs.find((l) => l.dateIso === todayIso);
    const updated: DailyLogEntry = existing
      ? { ...existing, weightKg: cleanKg }
      : {
          id: `log-${todayIso}`,
          dateIso: todayIso,
          weightKg: cleanKg,
          exercises: [],
          dietAdherencePct: 85,
          hydrationMet: true,
          hunger: 3,
          energy: 4,
          soreness: 2,
          sleepHours: 7.5,
        };
    await addOrUpdateDailyLog(updated);
    const nextProfile = { ...profile, weightKg: cleanKg };
    setProfile(nextProfile);
    if (appMode !== 'demo') {
      await saveUserProfile(nextProfile);
    }
  };

  const quickLogExerciseToday = async (exerciseEntry: LoggedExerciseEntry) => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const existing = logs.find((l) => l.dateIso === todayIso);
    const updated: DailyLogEntry = existing
      ? {
          ...existing,
          exercises: [...existing.exercises, exerciseEntry],
        }
      : {
          id: `log-${todayIso}`,
          dateIso: todayIso,
          weightKg: profile.weightKg,
          exercises: [exerciseEntry],
          dietAdherencePct: 85,
          hydrationMet: true,
          hunger: 3,
          energy: 4,
          soreness: 2,
          sleepHours: 7.5,
        };
    await addOrUpdateDailyLog(updated);
  };

  const replaceAllData = async (nextProfile: UserProfile | null, nextLogs: DailyLogEntry[]) => {
    if (nextProfile) {
      setProfile(nextProfile);
      setHasOnboarded(true);
      setAppMode('personal');
      saveAppMode('personal');
    }
    setLogs(nextLogs);
  };

  const resetToWelcome = async () => {
    await clearAllStoredProfileAndLogs();
    setProfile(DEFAULT_GUEST_PROFILE);
    setLogs([]);
    setHasOnboarded(false);
    setMealSelections({});
    setAppMode('welcome');
    saveAppMode('welcome');
    saveTourCompleted(false);
    setTourCompleted(false);
    setIsTourOpen(false);
  };

  const swapMealSlot = (slotKey: MealSlotKey) => {
    setMealSelections((prev) => {
      const next = { ...prev, [slotKey]: (prev[slotKey] ?? 0) + 1 };
      saveMealSelections(next);
      return next;
    });
  };

  const startTour = (step = 0) => {
    setTourStep(step);
    setIsTourOpen(true);
  };

  const closeTour = (markCompleted = true) => {
    setIsTourOpen(false);
    if (markCompleted) {
      setTourCompleted(true);
      saveTourCompleted(true);
    }
  };

  const muscleStimulus = useMemo(() => computeMuscleStimulus(logs), [logs]);

  const calibration = useMemo(() => {
    const msPerWeek = 7 * 24 * 60 * 60 * 1000;
    const weeksOnPlan = Math.max(
      1,
      Math.floor((Date.now() - new Date(profile.createdAtIso).getTime()) / msPerWeek) + 1,
    );
    const recentHunger = logs.slice(0, 7);
    const avgRecentHunger =
      recentHunger.length > 0
        ? recentHunger.reduce((acc, l) => acc + l.hunger, 0) / recentHunger.length
        : 0;
    const weights = logs.filter((l) => typeof l.weightKg === 'number');
    let observedWeeklyWeightChangeKg: number | null = null;
    if (weights.length >= 2) {
      observedWeeklyWeightChangeKg =
        (weights[0].weightKg! - weights[weights.length - 1].weightKg!) / Math.max(1, weeksOnPlan);
    }
    return {
      weeksOnPlan,
      continuousDeficitWeeks: profile.goal === 'fat_loss' ? weeksOnPlan : 0,
      observedWeeklyWeightChangeKg,
      plateauDays: 0,
      avgRecentHunger,
    };
  }, [profile, logs]);

  const nutritionPlan = useMemo(
    () => computeNutritionPlan(profile, calibration),
    [profile, calibration],
  );
  const mealPlan = useMemo(
    () => generateRegionalMealPlan(profile, nutritionPlan, mealSelections),
    [profile, nutritionPlan, mealSelections],
  );
  const trainingJourney = useMemo(() => generateTrainingJourney(profile), [profile]);

  const value: AtlasContextValue = {
    isReady,
    appMode,
    hasOnboarded,
    profile,
    logs,
    theme,
    nutritionPlan,
    mealPlan,
    mealSelections,
    trainingJourney,
    muscleStimulus,
    isTourOpen,
    tourStep,
    tourCompleted,
    toggleTheme,
    updateProfile,
    addOrUpdateDailyLog,
    quickLogWeightToday,
    quickLogExerciseToday,
    replaceAllData,
    enterDemoMode,
    resetToWelcome,
    swapMealSlot,
    startTour,
    setTourStep,
    closeTour,
  };

  return <AtlasContext.Provider value={value}>{children}</AtlasContext.Provider>;
}

export function useAtlas(): AtlasContextValue {
  const ctx = useContext(AtlasContext);
  if (!ctx) throw new Error('useAtlas must be used inside AtlasProvider');
  return ctx;
}
