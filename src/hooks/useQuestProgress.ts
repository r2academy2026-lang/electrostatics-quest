import { useCallback, useEffect, useState } from 'react';
import { ModuleId, QuestProgress } from '../types/electrostatics';

const STORAGE_KEY = 'electrostatics_quest_progress_v1';

const DEFAULT_PROGRESS: QuestProgress = {
  completedLessons: [],
  completedSections: [],
  inlineChecksSolved: [],
  quizBestScores: {},
  missedQuestionIds: [],
  solvedProblemIds: [],
  flashcardStatus: {},
  examHistory: [],
  lastVisitedModule: null,
};

function loadProgress(): QuestProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<QuestProgress>;
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      completedSections: Array.isArray(parsed.completedSections) ? parsed.completedSections : [],
      inlineChecksSolved: Array.isArray(parsed.inlineChecksSolved) ? parsed.inlineChecksSolved : [],
      quizBestScores: parsed.quizBestScores && typeof parsed.quizBestScores === 'object' ? parsed.quizBestScores : {},
      missedQuestionIds: Array.isArray(parsed.missedQuestionIds) ? parsed.missedQuestionIds : [],
      solvedProblemIds: Array.isArray(parsed.solvedProblemIds) ? parsed.solvedProblemIds : [],
      flashcardStatus: parsed.flashcardStatus && typeof parsed.flashcardStatus === 'object' ? parsed.flashcardStatus : {},
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      lastVisitedModule: parsed.lastVisitedModule ?? null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useQuestProgress() {
  const [progress, setProgress] = useState<QuestProgress>(() => loadProgress());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [progress]);

  const markSectionComplete = useCallback((sectionId: string) => {
    setProgress((prev) => {
      if (prev.completedSections.includes(sectionId)) return prev;
      return {
        ...prev,
        completedSections: [...prev.completedSections, sectionId],
      };
    });
  }, []);

  const markLessonComplete = useCallback((moduleId: ModuleId) => {
    setProgress((prev) => {
      if (prev.completedLessons.includes(moduleId)) return prev;
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, moduleId],
        lastVisitedModule: moduleId,
      };
    });
  }, []);

  const markInlineCheckSolved = useCallback((checkId: string) => {
    setProgress((prev) => {
      if (prev.inlineChecksSolved.includes(checkId)) return prev;
      return {
        ...prev,
        inlineChecksSolved: [...prev.inlineChecksSolved, checkId],
      };
    });
  }, []);

  const recordQuizResult = useCallback(
    (moduleId: ModuleId, score: number, total: number, missedIds: string[], clearedIds: string[]) => {
      setProgress((prev) => {
        const existingBest = prev.quizBestScores[moduleId];
        const nextBest =
          !existingBest || score / total >= existingBest.score / existingBest.total
            ? { score, total }
            : existingBest;

        const missedSet = new Set(prev.missedQuestionIds);
        for (const id of clearedIds) missedSet.delete(id);
        for (const id of missedIds) missedSet.add(id);

        return {
          ...prev,
          quizBestScores: {
            ...prev.quizBestScores,
            [moduleId]: nextBest,
          },
          missedQuestionIds: Array.from(missedSet),
          lastVisitedModule: moduleId,
        };
      });
    },
    []
  );

  const markProblemSolved = useCallback((problemId: string) => {
    setProgress((prev) => {
      if (prev.solvedProblemIds.includes(problemId)) return prev;
      return {
        ...prev,
        solvedProblemIds: [...prev.solvedProblemIds, problemId],
      };
    });
  }, []);

  const setFlashcardStatus = useCallback((cardId: string, status: 'known' | 'review') => {
    setProgress((prev) => ({
      ...prev,
      flashcardStatus: {
        ...prev.flashcardStatus,
        [cardId]: status,
      },
    }));
  }, []);

  const recordExamAttempt = useCallback(
    (score: number, total: number, durationSeconds: number, missedIds: string[], clearedIds: string[]) => {
      setProgress((prev) => {
        const missedSet = new Set(prev.missedQuestionIds);
        for (const id of clearedIds) missedSet.delete(id);
        for (const id of missedIds) missedSet.add(id);

        return {
          ...prev,
          examHistory: [
            {
              id: `exam-${Date.now()}`,
              dateIso: new Date().toISOString(),
              score,
              total,
              percentage: Math.round((score / total) * 100),
              durationSeconds,
            },
            ...prev.examHistory,
          ].slice(0, 15),
          missedQuestionIds: Array.from(missedSet),
        };
      });
    },
    []
  );

  const setLastVisitedModule = useCallback((moduleId: ModuleId) => {
    setProgress((prev) => ({
      ...prev,
      lastVisitedModule: moduleId,
    }));
  }, []);

  const clearMissedQuestion = useCallback((questionId: string) => {
    setProgress((prev) => ({
      ...prev,
      missedQuestionIds: prev.missedQuestionIds.filter((id) => id !== questionId),
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    progress,
    markSectionComplete,
    markLessonComplete,
    markInlineCheckSolved,
    recordQuizResult,
    markProblemSolved,
    setFlashcardStatus,
    recordExamAttempt,
    setLastVisitedModule,
    clearMissedQuestion,
    resetProgress,
  };
}
