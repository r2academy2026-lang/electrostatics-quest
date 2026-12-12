import React from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Circle, FlaskConical, HelpCircle } from 'lucide-react';
import { CURRICULUM_MODULES } from '../../data/curriculum';
import { NUMERICAL_PROBLEMS } from '../../data/problems';
import { FLASHCARDS } from '../../data/revision';
import { ModuleId, QuestProgress } from '../../types/electrostatics';

interface CurriculumOverviewProps {
  progress: QuestProgress;
  onOpenLesson: (id: ModuleId) => void;
  onOpenSimulation: (id: ModuleId) => void;
  onOpenQuiz: (id: ModuleId) => void;
  onStartExam: () => void;
}

export const CurriculumOverview: React.FC<CurriculumOverviewProps> = ({
  progress,
  onOpenLesson,
  onOpenSimulation,
  onOpenQuiz,
  onStartExam,
}) => {
  const completedModulesCount = progress.completedLessons.length;
  const solvedProblemsCount = progress.solvedProblemIds.length;
  const knownCardsCount = Object.values(progress.flashcardStatus).filter((s) => s === 'known').length;

  const quizEntries = Object.values(progress.quizBestScores).filter(
    (v): v is { score: number; total: number } => Boolean(v)
  );
  const avgQuizPct =
    quizEntries.length > 0
      ? Math.round(
          (quizEntries.reduce((acc, item) => acc + item.score / item.total, 0) / quizEntries.length) * 100
        )
      : null;

  const resumeModule =
    CURRICULUM_MODULES.find((m) => m.id === progress.lastVisitedModule) ??
    CURRICULUM_MODULES.find((m) => !progress.completedLessons.includes(m.id)) ??
    CURRICULUM_MODULES[0];

  return (
    <section className="space-y-8">
      {/* Hero Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-medium text-sky-700">
            Interactive Physics Curriculum · 6 Modules · 6 Live Labs · 30 Quiz Items
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 tracking-tight text-balance">
            Master Electrostatics from Point Charges to Dielectrics
          </h1>
          <p className="text-sm md:text-base text-slate-600 leading-relaxed">
            Explore real-time electric field streamlines, equipotential contours, Coulomb force vectors, and
            capacitor circuits alongside guided lessons, numerical challenges, and active-recall revision.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => onOpenLesson(resumeModule.id)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
          >
            {progress.lastVisitedModule ? `Resume Module ${resumeModule.order}` : 'Start Module 1'}
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={onStartExam}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            Take Mastery Exam
          </button>
        </div>
      </div>

      {/* 4-Column Progress Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Modules Completed</div>
          <div className="text-2xl font-display font-semibold tabular-nums text-slate-900 mt-1">
            {completedModulesCount} / {CURRICULUM_MODULES.length}
          </div>
          <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-600 transition-all"
              style={{ width: `${(completedModulesCount / CURRICULUM_MODULES.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Problems Solved</div>
          <div className="text-2xl font-display font-semibold tabular-nums text-slate-900 mt-1">
            {solvedProblemsCount} / {NUMERICAL_PROBLEMS.length}
          </div>
          <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all"
              style={{ width: `${(solvedProblemsCount / NUMERICAL_PROBLEMS.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Average Quiz Score</div>
          <div className="text-2xl font-display font-semibold tabular-nums text-slate-900 mt-1">
            {avgQuizPct !== null ? `${avgQuizPct}%` : '—'}
          </div>
          <div className="text-xs text-slate-500 mt-2">
            {quizEntries.length} of {CURRICULUM_MODULES.length} quizzes attempted
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Flashcards Mastered</div>
          <div className="text-2xl font-display font-semibold tabular-nums text-slate-900 mt-1">
            {knownCardsCount} / {FLASHCARDS.length}
          </div>
          <div className="text-xs text-slate-500 mt-2">
            {progress.missedQuestionIds.length} missed items queued for review
          </div>
        </div>
      </div>

      {/* Curriculum Module Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Quest Modules</h2>
          <span className="text-xs text-slate-500">Select a module lesson, simulation, or quiz</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CURRICULUM_MODULES.map((mod) => {
            const isLessonDone = progress.completedLessons.includes(mod.id);
            const quizBest = progress.quizBestScores[mod.id];
            const sectionsRead = mod.sections.filter((s) => progress.completedSections.includes(s.id)).length;

            return (
              <article
                key={mod.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-5 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      Module 0{mod.order} · {mod.difficulty} · {mod.durationMinutes} min
                    </span>
                    {isLessonDone ? (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                        <Circle className="w-3.5 h-3.5" />
                        {sectionsRead}/{mod.sections.length} Read
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-semibold text-slate-900 leading-snug">{mod.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{mod.subtitle}</p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Lab: {mod.simulationTitle}</span>
                    {quizBest && (
                      <span className="font-mono tabular-nums font-semibold text-slate-800">
                        Quiz: {quizBest.score}/{quizBest.total}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => onOpenLesson(mod.id)}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Lesson
                    </button>
                    <button
                      onClick={() => onOpenSimulation(mod.id)}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      Lab
                    </button>
                    <button
                      onClick={() => onOpenQuiz(mod.id)}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      Quiz
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
