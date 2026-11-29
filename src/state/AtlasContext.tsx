import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  DailyLogEntry,
  InteractiveMuscleId,
  LoggedExerciseEntry,
  MuscleStimulusSummary,
  UserProfile,
} from '../core/types/domain';
import {
  loadDailyLogs,
  loadThemePreference,
  loadUserProfile,
  saveDailyLogs,
  saveThemePreference,
  saveUserProfile,
} from '../core/storage/db';
import { computeNutritionPlan, type NutritionPlan } from '../core/nutrition/nutritionEngine';
import { generateRegionalMealPlan, type MealBlueprint } from '../core/nutrition/mealPlanner';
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

interface AtlasContextValue {
  isReady: boolean;
  hasOnboarded: boolean;
  profile: UserProfile;
  logs: DailyLogEntry[];
  theme: 'light' | 'dark';
  nutritionPlan: NutritionPlan;
  mealPlan: MealBlueprint[];
  trainingJourney: TrainingJourneyPlan;
  muscleStimulus: Record<InteractiveMuscleId, MuscleStimulusSummary>;
  toggleTheme: () => void;
  updateProfile: (next: UserProfile, markOnboarded?: boolean) => Promise<void>;
  addOrUpdateDailyLog: (entry: DailyLogEntry) => Promise<void>;
  quickLogExerciseToday: (entry: LoggedExerciseEntry) => Promise<void>;
  replaceAllData: (nextProfile: UserProfile | null, nextLogs: DailyLogEntry[]) => Promise<void>;
}

const AtlasContext = createContext<AtlasContextValue | null>(null);

export function AtlasProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_GUEST_PROFILE);
  const [logs, setLogs] = useState<DailyLogEntry[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadThemePreference());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveThemePreference(theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    (async () => {
      const [savedProfile, savedLogs] = await Promise.all([loadUserProfile(), loadDailyLogs()]);
      if (!active) return;
      if (savedProfile) {
        setProfile(savedProfile);
        setHasOnboarded(true);
      }
      if (savedLogs.length > 0) {
        setLogs(savedLogs);
      }
      setIsReady(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const updateProfile = async (next: UserProfile, markOnboarded = true) => {
    setProfile(next);
    if (markOnboarded) setHasOnboarded(true);
    await saveUserProfile(next);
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
    await saveDailyLogs(nextLogs);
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
    }
    setLogs(nextLogs);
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
      observedWeeklyWeightChangeKg = (weights[0].weightKg! - weights[weights.length - 1].weightKg!) / Math.max(1, weeksOnPlan);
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
    () => generateRegionalMealPlan(profile, nutritionPlan),
    [profile, nutritionPlan],
  );
  const trainingJourney = useMemo(() => generateTrainingJourney(profile), [profile]);

  const value: AtlasContextValue = {
    isReady,
    hasOnboarded,
    profile,
    logs,
    theme,
    nutritionPlan,
    mealPlan,
    trainingJourney,
    muscleStimulus,
    toggleTheme,
    updateProfile,
    addOrUpdateDailyLog,
    quickLogExerciseToday,
    replaceAllData,
  };

  return <AtlasContext.Provider value={value}>{children}</AtlasContext.Provider>;
}

export function useAtlas(): AtlasContextValue {
  const ctx = useContext(AtlasContext);
  if (!ctx) throw new Error('useAtlas must be used inside AtlasProvider');
  return ctx;
}
