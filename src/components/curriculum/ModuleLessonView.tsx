import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, FlaskConical, HelpCircle } from 'lucide-react';
import { CURRICULUM_MODULES } from '../../data/curriculum';
import { ModuleId, QuestProgress } from '../../types/electrostatics';
import { SimulationRenderer } from '../simulations/SimulationHub';

interface ModuleLessonViewProps {
  moduleId: ModuleId;
  progress: QuestProgress;
  onSelectModule: (id: ModuleId) => void;
  onBackToCurriculum: () => void;
  onMarkSectionComplete: (sectionId: string) => void;
  onMarkLessonComplete: (moduleId: ModuleId) => void;
  onMarkInlineCheckSolved: (checkId: string) => void;
  onOpenQuiz: (moduleId: ModuleId) => void;
  onOpenSimulation: (moduleId: ModuleId) => void;
}

export const ModuleLessonView: React.FC<ModuleLessonViewProps> = ({
  moduleId,
  progress,
  onSelectModule,
  onBackToCurriculum,
  onMarkSectionComplete,
  onMarkLessonComplete,
  onMarkInlineCheckSolved,
  onOpenQuiz,
  onOpenSimulation,
}) => {
  const modIndex = CURRICULUM_MODULES.findIndex((m) => m.id === moduleId);
  const mod = CURRICULUM_MODULES[modIndex >= 0 ? modIndex : 0];
  const prevMod = modIndex > 0 ? CURRICULUM_MODULES[modIndex - 1] : null;
  const nextMod = modIndex < CURRICULUM_MODULES.length - 1 ? CURRICULUM_MODULES[modIndex + 1] : null;

  const [showInlineLab, setShowInlineLab] = useState<boolean>(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setShowInlineLab(false);
    setSelectedAnswers({});
  }, [moduleId]);

  const isLessonComplete = progress.completedLessons.includes(mod.id);

  const handleChooseInlineOption = (checkId: string, optIdx: number, correctIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [checkId]: optIdx }));
    if (optIdx === correctIdx) {
      onMarkInlineCheckSolved(checkId);
    }
  };

  return (
    <section className="space-y-6">
      {/* Top Breadcrumb & Module Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <button
          onClick={onBackToCurriculum}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Curriculum
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          {CURRICULUM_MODULES.map((m) => (
            <button
              key={m.id}
              onClick={() => onSelectModule(m.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                m.id === mod.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              M{m.order}
            </button>
          ))}
        </div>
      </div>

      {/* Lesson Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs text-slate-500">
              Module 0{mod.order} · {mod.difficulty} · {mod.durationMinutes} min read
            </div>
            <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">{mod.title}</h1>
            <p className="text-sm text-slate-600">{mod.subtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => setShowInlineLab((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              {showInlineLab ? 'Hide Embedded Lab' : 'Open Interactive Lab Here'}
            </button>
            <button
              onClick={() => onOpenSimulation(mod.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              Full Simulation View
            </button>
          </div>
        </div>

        {/* Learning Objectives */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <h2 className="text-xs font-semibold text-slate-700 mb-2">Learning Objectives</h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700">
            {mod.objectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono text-sky-700 font-semibold">{idx + 1}.</span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Optional Embedded Simulation Stage */}
      {showInlineLab && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-base font-semibold text-slate-900">{mod.simulationTitle}</h2>
            <button
              onClick={() => setShowInlineLab(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Collapse Lab
            </button>
          </div>
          <SimulationRenderer moduleId={mod.id} />
        </div>
      )}

      {/* Lesson Sections */}
      <div className="space-y-5">
        {mod.sections.map((section) => {
          const isRead = progress.completedSections.includes(section.id);
          return (
            <article key={section.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{section.title}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{section.summary}</p>
                </div>
                <button
                  onClick={() => onMarkSectionComplete(section.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    isRead
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isRead ? 'Section Read' : 'Mark Section Read'}
                </button>
              </div>

              <div className="space-y-3 text-sm text-slate-700 leading-relaxed max-w-4xl">
                {section.body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {section.formulas && section.formulas.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {section.formulas.map((f, idx) => (
                    <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                      <div className="text-xs font-medium text-slate-500">{f.label}</div>
                      <div className="text-base font-semibold text-slate-900 math-formula">{f.equation}</div>
                      <div className="text-xs text-slate-600">{f.variables}</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-3 bg-sky-50 border border-sky-200 rounded-lg text-xs text-sky-950">
                <strong className="font-semibold">Key Takeaway:</strong> {section.keyTakeaway}
              </div>
            </article>
          );
        })}
      </div>

      {/* Inline Concept Checks */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Check Your Understanding</h2>
          <p className="text-xs text-slate-500">Verify core concepts before taking the graded module quiz.</p>
        </div>

        <div className="space-y-5">
          {mod.inlineChecks.map((check, idx) => {
            const chosen = selectedAnswers[check.id];
            const isSolvedBefore = progress.inlineChecksSolved.includes(check.id);
            const hasAnswered = chosen !== undefined;
            const isCorrect = chosen === check.correctIndex;

            return (
              <div key={check.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-slate-900">
                    {idx + 1}. {check.prompt}
                  </p>
                  {isSolvedBefore && (
                    <span className="text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
                      Solved
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {check.options.map((opt, optIdx) => {
                    const isPicked = chosen === optIdx;
                    let cls = 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100';
                    if (hasAnswered) {
                      if (optIdx === check.correctIndex) {
                        cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-medium';
                      } else if (isPicked) {
                        cls = 'bg-rose-50 border-rose-400 text-rose-900';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleChooseInlineOption(check.id, optIdx, check.correctIndex)}
                        className={`text-left px-3.5 py-2.5 text-xs rounded-lg border transition-colors ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {hasAnswered && (
                  <div
                    className={`p-3 rounded-lg text-xs border ${
                      isCorrect
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    <strong>{isCorrect ? 'Correct: ' : 'Not quite: '}</strong>
                    {check.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Lesson Footer Navigation */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {prevMod && (
            <button
              onClick={() => onSelectModule(prevMod.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Module {prevMod.order}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onMarkLessonComplete(mod.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              isLessonComplete
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isLessonComplete ? 'Lesson Completed' : 'Mark Lesson Complete'}
          </button>

          <button
            onClick={() => onOpenQuiz(mod.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4" />
            Take Module {mod.order} Quiz
          </button>

          {nextMod && (
            <button
              onClick={() => onSelectModule(nextMod.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              Module {nextMod.order}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
