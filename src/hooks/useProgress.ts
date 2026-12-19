import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { ExerciseModule, NotationMode, SkillCategory, UserProgress } from '../types/music';

const STORAGE_KEY = 'sonora_music_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  xp: 120,
  streak: 3,
  hearts: 5,
  maxHearts: 5,
  isPro: false,
  proPlan: null,
  notation: 'solfege',
  muted: false,
  blitzHighScore: 0,
  dailyCompletedDate: null,
  completedModules: {},
  skills: {
    reading: 18,
    ear: 22,
    rhythm: 15,
    harmony: 12,
  },
  unlockedAchievements: [],
  totalExercisesCompleted: 0,
  perfectExercises: 0,
};

function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      skills: {
        ...DEFAULT_PROGRESS.skills,
        ...(parsed.skills ?? {}),
      },
      completedModules: parsed.completedModules ?? {},
      unlockedAchievements: parsed.unlockedAchievements ?? [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(loadProgress);

  useEffect(() => {
    soundEngine.setMuted(progress.muted);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota errors
    }
  }, [progress]);

  const toggleMute = useCallback(() => {
    setProgress((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const toggleNotation = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      notation: prev.notation === 'solfege' ? 'anglo' : ('solfege' as NotationMode),
    }));
  }, []);

  const loseHeart = useCallback(() => {
    setProgress((prev) => {
      if (prev.isPro) return prev;
      return { ...prev, hearts: Math.max(0, prev.hearts - 1) };
    });
  }, []);

  const refillHearts = useCallback(() => {
    setProgress((prev) => ({ ...prev, hearts: prev.maxHearts }));
  }, []);

  const completeModule = useCallback(
    (module: ExerciseModule, accuracy: number, bonusXp = 0) => {
      const passThreshold = module.passThreshold ?? 0;
      const passed = !module.isExam || accuracy >= passThreshold;
      const stars = !passed ? 0 : accuracy >= 95 ? 3 : accuracy >= 75 ? 2 : 1;
      const earnedXp = Math.round(module.xpReward * (accuracy / 100)) + bonusXp;
      const today = new Date().toISOString().slice(0, 10);

      setProgress((prev) => {
        const existing = prev.completedModules[module.id];
        const nextAchievements = new Set(prev.unlockedAchievements);
        nextAchievements.add('first-lesson');
        if (accuracy === 100) nextAchievements.add('perfect-score');
        if (module.kind === 'rhythm') nextAchievements.add('rhythm-king');
        if (module.kind === 'chord-builder') nextAchievements.add('chord-architect');
        if (module.isExam && passed) nextAchievements.add('exam-graduate');
        if (module.id === 'daily-mix') nextAchievements.add('daily-hero');

        const skillGain = Math.round(8 + (accuracy / 100) * 10);
        const cat: SkillCategory = module.category;

        return {
          ...prev,
          xp: prev.xp + earnedXp,
          streak:
            module.id === 'daily-mix' && prev.dailyCompletedDate !== today
              ? prev.streak + 1
              : prev.streak,
          dailyCompletedDate:
            module.id === 'daily-mix' ? today : prev.dailyCompletedDate,
          totalExercisesCompleted: prev.totalExercisesCompleted + 1,
          perfectExercises:
            accuracy === 100 ? prev.perfectExercises + 1 : prev.perfectExercises,
          completedModules: {
            ...prev.completedModules,
            [module.id]: {
              completed: Boolean(existing?.completed || passed),
              stars: Math.max(existing?.stars ?? 0, stars),
              bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, accuracy),
              attempts: (existing?.attempts ?? 0) + 1,
            },
          },
          skills: {
            ...prev.skills,
            [cat]: Math.min(100, (prev.skills[cat] ?? 0) + skillGain),
          },
          unlockedAchievements: Array.from(nextAchievements),
        };
      });

      return { stars, earnedXp };
    },
    []
  );

  const recordBlitzScore = useCallback((score: number) => {
    setProgress((prev) => {
      const nextAchievements = new Set(prev.unlockedAchievements);
      if (score >= 400) nextAchievements.add('blitz-star');
      return {
        ...prev,
        xp: prev.xp + Math.round(score / 8),
        blitzHighScore: Math.max(prev.blitzHighScore, score),
        skills: {
          ...prev.skills,
          reading: Math.min(100, prev.skills.reading + 4),
          ear: Math.min(100, prev.skills.ear + 4),
        },
        unlockedAchievements: Array.from(nextAchievements),
      };
    });
  }, []);

  const activatePro = useCallback((plan: 'monthly' | 'annual') => {
    soundEngine.playFanfare();
    setProgress((prev) => {
      const nextAchievements = new Set(prev.unlockedAchievements);
      nextAchievements.add('pro-member');
      return {
        ...prev,
        isPro: true,
        proPlan: plan,
        hearts: prev.maxHearts,
        xp: prev.isPro ? prev.xp : prev.xp + 150,
        unlockedAchievements: Array.from(nextAchievements),
      };
    });
  }, []);

  const downgradeToFree = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      isPro: false,
      proPlan: null,
      hearts: prev.maxHearts,
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return {
    progress,
    toggleMute,
    toggleNotation,
    loseHeart,
    refillHearts,
    completeModule,
    recordBlitzScore,
    activatePro,
    downgradeToFree,
    resetProgress,
  };
}
