import { useCallback, useSyncExternalStore, createContext, useContext } from 'react';
import type { LearningProgress, WordProgress } from '@/types';

const STORAGE_KEY = 'starwords-progress';
const listeners = new Set<() => void>();
let progressSnapshot: LearningProgress | null = null;

/* 旧默认语速：仍为该值的存量设置视为未手动调整过，迁移到新默认值 */
const LEGACY_VOICE_SPEED = 0.8;

export const DEFAULT_PROGRESS: LearningProgress = {
  currentWeek: 1,
  words: [],
  streakDays: 0,
  lastLearnedDate: null,
  achievements: [],
  settings: {
    voiceSpeed: 0.6,
    difficulty: 'easy',
  },
};

function loadProgress(): LearningProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as LearningProgress;
    const settings = { ...DEFAULT_PROGRESS.settings, ...parsed.settings };
    // 旧默认语速对儿童偏快，未手动调整过的用户跟随新默认值
    if (settings.voiceSpeed === LEGACY_VOICE_SPEED) {
      settings.voiceSpeed = DEFAULT_PROGRESS.settings.voiceSpeed;
    }
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      settings,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

function saveProgress(progress: LearningProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // silently fail
  }
}

function getProgressSnapshot(): LearningProgress {
  if (progressSnapshot === null) {
    progressSnapshot = loadProgress();
  }
  return progressSnapshot;
}

function setProgressSnapshot(progress: LearningProgress): void {
  progressSnapshot = { ...progress };
  saveProgress(progressSnapshot);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useLocalStorage() {
  const progress = useSyncExternalStore(
    subscribe,
    getProgressSnapshot,
    () => DEFAULT_PROGRESS
  );

  const setProgress = useCallback((updater: LearningProgress | ((prev: LearningProgress) => LearningProgress)) => {
    const prev = getProgressSnapshot();
    const next = typeof updater === 'function' ? updater(prev) : updater;
    setProgressSnapshot(next);
  }, []);

  const markWordLearned = useCallback(
    (wordId: string, score: number) => {
      setProgress((prev) => {
        const existingIndex = prev.words.findIndex((w) => w.wordId === wordId);
        const now = new Date().toISOString();
        let newWords: WordProgress[];

        if (existingIndex >= 0) {
          newWords = prev.words.map((w, i) =>
            i === existingIndex
              ? { ...w, learned: true, score: Math.max(w.score, score), attempts: w.attempts + 1, lastAttemptAt: now }
              : w
          );
        } else {
          const newEntry: WordProgress = {
            wordId,
            learned: true,
            score,
            attempts: 1,
            lastAttemptAt: now,
          };
          newWords = [...prev.words, newEntry];
        }

        // Update streak
        const today = now.split('T')[0];
        const lastDate = prev.lastLearnedDate;
        let newStreak = prev.streakDays;
        if (!lastDate) {
          newStreak = 1;
        } else {
          const last = new Date(lastDate);
          const todayDate = new Date(today);
          const diffDays = Math.floor((todayDate.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
          if (diffDays === 1) {
            newStreak = prev.streakDays + 1;
          } else if (diffDays === 0) {
            newStreak = prev.streakDays;
          } else {
            newStreak = 1;
          }
        }

        return {
          ...prev,
          words: newWords,
          streakDays: newStreak,
          lastLearnedDate: today,
        };
      });
    },
    [setProgress]
  );

  const resetProgress = useCallback(() => {
    setProgressSnapshot({ ...DEFAULT_PROGRESS });
  }, []);

  const updateSettings = useCallback(
    (settings: Partial<LearningProgress['settings']>) => {
      setProgress((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...settings },
      }));
    },
    [setProgress]
  );

  const advanceWeek = useCallback(
    (maxWeek: number) => {
      setProgress((prev) => ({
        ...prev,
        currentWeek: Math.min(prev.currentWeek + 1, maxWeek),
      }));
    },
    [setProgress]
  );

  const getWordProgress = useCallback(
    (wordId: string): WordProgress | undefined => {
      return progress.words.find((w) => w.wordId === wordId);
    },
    [progress.words]
  );

  return {
    progress,
    setProgress,
    markWordLearned,
    resetProgress,
    updateSettings,
    advanceWeek,
    getWordProgress,
  };
}

/* ------------------------------------------------------------------ */
/*  Context — allows all components to share a single state instance   */
/* ------------------------------------------------------------------ */
interface LocalStorageContextType {
  progress: LearningProgress;
  setProgress: (updater: LearningProgress | ((prev: LearningProgress) => LearningProgress)) => void;
  markWordLearned: (wordId: string, score: number) => void;
  resetProgress: () => void;
  updateSettings: (settings: Partial<LearningProgress['settings']>) => void;
  getWordProgress: (wordId: string) => WordProgress | undefined;
}

const LocalStorageContext = createContext<LocalStorageContextType | null>(null);

export function useLocalStorageContext(): LocalStorageContextType {
  const ctx = useContext(LocalStorageContext);
  if (!ctx) throw new Error('useLocalStorageContext must be used within LocalStorageProvider');
  return ctx;
}

export const LocalStorageProvider = LocalStorageContext.Provider;
