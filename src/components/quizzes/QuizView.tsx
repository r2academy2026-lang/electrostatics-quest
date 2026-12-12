import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import { CURRICULUM_MODULES } from '../../data/curriculum';
import { buildMasteryExam, QUIZ_QUESTIONS } from '../../data/quizzes';
import { ModuleId, QuestProgress, QuizQuestion } from '../../types/electrostatics';

interface QuizViewProps {
  mode: 'module' | 'exam';
  activeModuleId: ModuleId;
  progress: QuestProgress;
  onSelectModule: (id: ModuleId) => void;
  onSwitchMode: (mode: 'module' | 'exam') => void;
  onRecordModuleQuiz: (
    moduleId: ModuleId,
    score: number,
    total: number,
    missedIds: string[],
    clearedIds: string[]
  ) => void;
  onRecordExamAttempt: (
    score: number,
    total: number,
    durationSeconds: number,
    missedIds: string[],
    clearedIds: string[]
  ) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  mode,
  activeModuleId,
  progress,
  onSelectModule,
  onSwitchMode,
  onRecordModuleQuiz,
  onRecordExamAttempt,
}) => {
  const [examQuestions, setExamQuestions] = useState<QuizQuestion[]>(() => buildMasteryExam(15));
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const questions = useMemo(() => {
    if (mode === 'exam') return examQuestions;
    return QUIZ_QUESTIONS.filter((q) => q.moduleId === activeModuleId);
  }, [mode, examQuestions, activeModuleId]);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setElapsedSeconds(0);
  }, [mode, activeModuleId]);

  useEffect(() => {
    if (mode !== 'exam' || submitted) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, submitted]);

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;

  const scoreSummary = useMemo(() => {
    let score = 0;
    const missedIds: string[] = [];
    const clearedIds: string[] = [];
    for (const q of questions) {
      if (answers[q.id] === q.correctIndex) {
        score++;
        clearedIds.push(q.id);
      } else {
        missedIds.push(q.id);
      }
    }
    return {
      score,
      total: questions.length,
      pct: questions.length > 0 ? Math.round((score / questions.length) * 100) : 0,
      missedIds,
      clearedIds,
    };
  }, [questions, answers]);

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
    if (mode === 'module') {
      onRecordModuleQuiz(
        activeModuleId,
        scoreSummary.score,
        scoreSummary.total,
        scoreSummary.missedIds,
        scoreSummary.clearedIds
      );
    } else {
      onRecordExamAttempt(
        scoreSummary.score,
        scoreSummary.total,
        elapsedSeconds,
        scoreSummary.missedIds,
        scoreSummary.clearedIds
      );
    }
  };

  const handleRetake = () => {
    if (mode === 'exam') {
      setExamQuestions(buildMasteryExam(15));
    }
    setAnswers({});
    setSubmitted(false);
    setElapsedSeconds(0);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const activeMod = CURRICULUM_MODULES.find((m) => m.id === activeModuleId) ?? CURRICULUM_MODULES[0];

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-sky-700 mb-1">
            {mode === 'exam' ? 'Comprehensive Assessment' : `Module 0${activeMod.order} Assessment`}
          </p>
          <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
            {mode === 'exam' ? 'Electrostatics Mastery Exam (15 Questions)' : `${activeMod.title} Quiz`}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {mode === 'exam'
              ? 'Mixed conceptual and quantitative assessment sampled across all 6 curriculum modules.'
              : 'Complete all 5 questions to record your module score and add any missed items to Revision.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 bg-slate-100 rounded-lg">
            <button
              onClick={() => onSwitchMode('module')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'module' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Module Quizzes
            </button>
            <button
              onClick={() => onSwitchMode('exam')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'exam' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mastery Exam
            </button>
          </div>
        </div>
      </div>

      {/* Module Selector (when in Module Quiz mode) */}
      {mode === 'module' && (
        <div className="flex flex-wrap gap-1.5">
          {CURRICULUM_MODULES.map((m) => {
            const best = progress.quizBestScores[m.id];
            return (
              <button
                key={m.id}
                onClick={() => onSelectModule(m.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  m.id === activeModuleId
                    ? 'bg-sky-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                0{m.order}. {m.title}
                {best ? ` (${best.score}/${best.total})` : ''}
              </button>
            );
          })}
        </div>
      )}

      {/* Status & Timer Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-xs text-slate-600 font-mono tabular-nums">
          <span>
            Answered: <strong className="text-slate-900">{answeredCount}</strong> / {questions.length}
          </span>
          {mode === 'exam' && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              {formatTimer(elapsedSeconds)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {submitted ? (
            <button
              onClick={handleRetake}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {mode === 'exam' ? 'New Mastery Exam' : 'Retake Quiz'}
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={answeredCount < questions.length}
              className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
            >
              {answeredCount < questions.length
                ? `Answer All Questions (${questions.length - answeredCount} left)`
                : 'Submit & Grade'}
            </button>
          )}
        </div>
      </div>

      {/* Results Banner when submitted */}
      {submitted && (
        <div
          className={`rounded-xl border p-5 space-y-4 ${
            scoreSummary.pct >= 80
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : scoreSummary.pct >= 60
                ? 'bg-sky-50 border-sky-200 text-sky-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Award className="w-6 h-6 shrink-0" />
              <div>
                <div className="text-base font-semibold tabular-nums">
                  Score: {scoreSummary.score} / {scoreSummary.total} ({scoreSummary.pct}%)
                </div>
                <div className="text-xs opacity-90">
                  {scoreSummary.missedIds.length === 0
                    ? 'Perfect mastery! Zero missed items.'
                    : `${scoreSummary.missedIds.length} missed question(s) added to your Revision Weak-Spot queue.`}
                </div>
              </div>
            </div>

            {mode === 'exam' && progress.examHistory.length > 0 && (
              <div className="text-xs font-mono tabular-nums">
                Attempts logged: {progress.examHistory.length}
              </div>
            )}
          </div>

          {mode === 'exam' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-3 border-t border-black/10">
              {CURRICULUM_MODULES.map((m) => {
                const modQs = questions.filter((q) => q.moduleId === m.id);
                const modRight = modQs.filter((q) => answers[q.id] === q.correctIndex).length;
                return (
                  <div key={m.id} className="bg-white/75 rounded-lg px-2.5 py-2 text-xs">
                    <div className="text-slate-600 truncate">0{m.order}. {m.title}</div>
                    <div className="font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                      {modRight} / {modQs.length}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Question List */}
      <div className="space-y-4">
        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correctIndex;
          const modMeta = CURRICULUM_MODULES.find((m) => m.id === q.moduleId);

          return (
            <article key={q.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Question {idx + 1} · {modMeta?.title} · {q.type === 'quantitative' ? 'Calculation' : 'Conceptual'}
                </span>
                {submitted && (
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      isCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                )}
              </div>

              <h3 className="text-sm md:text-base font-medium text-slate-900 leading-snug">{q.question}</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isSelected = picked === optIdx;
                  let btnStyle = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';

                  if (!submitted && isSelected) {
                    btnStyle = 'bg-sky-50 border-sky-600 text-sky-950 font-medium ring-1 ring-sky-600';
                  } else if (submitted) {
                    if (optIdx === q.correctIndex) {
                      btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
                    } else if (isSelected) {
                      btnStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                    } else {
                      btnStyle = 'bg-white border-slate-200 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      disabled={submitted}
                      className={`text-left px-4 py-2.5 text-xs md:text-sm rounded-lg border transition-colors ${btnStyle}`}
                    >
                      <span className="font-mono font-semibold mr-2">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700">
                  <strong className="text-slate-900">Explanation:</strong> {q.explanation}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
