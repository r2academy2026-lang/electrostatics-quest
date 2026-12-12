import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  RotateCcw,
  Search,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { CURRICULUM_MODULES } from '../../data/curriculum';
import { QUIZ_QUESTIONS } from '../../data/quizzes';
import { FLASHCARDS, FORMULA_SHEET } from '../../data/revision';
import { ModuleId, QuestProgress } from '../../types/electrostatics';

interface RevisionHubViewProps {
  progress: QuestProgress;
  onSetFlashcardStatus: (cardId: string, status: 'known' | 'review') => void;
  onResetProgress: () => void;
  onRetryClearedQuestion: (questionId: string) => void;
}

type RevisionTab = 'flashcards' | 'formulas' | 'weak-spots';

export const RevisionHubView: React.FC<RevisionHubViewProps> = ({
  progress,
  onSetFlashcardStatus,
  onResetProgress,
  onRetryClearedQuestion,
}) => {
  const [activeTab, setActiveTab] = useState<RevisionTab>('flashcards');
  const [moduleFilter, setModuleFilter] = useState<ModuleId | 'all'>('all');
  const [reviewOnly, setReviewOnly] = useState<boolean>(false);
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [formulaSearch, setFormulaSearch] = useState<string>('');
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [retryChoices, setRetryChoices] = useState<Record<string, number>>({});

  const filteredCards = useMemo(() => {
    return FLASHCARDS.filter((c) => {
      if (moduleFilter !== 'all' && c.moduleId !== moduleFilter) return false;
      if (reviewOnly && progress.flashcardStatus[c.id] === 'known') return false;
      return true;
    });
  }, [moduleFilter, reviewOnly, progress.flashcardStatus]);

  const safeIndex = filteredCards.length > 0 ? Math.min(cardIndex, filteredCards.length - 1) : 0;
  const currentCard = filteredCards[safeIndex] ?? null;

  const filteredFormulas = useMemo(() => {
    const q = formulaSearch.trim().toLowerCase();
    return FORMULA_SHEET.filter((f) => {
      if (moduleFilter !== 'all' && f.moduleId !== moduleFilter) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.equation.toLowerCase().includes(q) ||
        f.notes.toLowerCase().includes(q)
      );
    });
  }, [moduleFilter, formulaSearch]);

  const missedQuestions = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => progress.missedQuestionIds.includes(q.id)),
    [progress.missedQuestionIds]
  );

  const handleNextCard = () => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % filteredCards.length);
  };

  const handlePrevCard = () => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  };

  const handleRandomCard = () => {
    if (filteredCards.length <= 1) return;
    setIsFlipped(false);
    let next = Math.floor(Math.random() * filteredCards.length);
    if (next === safeIndex) next = (safeIndex + 1) % filteredCards.length;
    setCardIndex(next);
  };

  const knownCount = FLASHCARDS.filter((c) => progress.flashcardStatus[c.id] === 'known').length;
  const reviewCount = FLASHCARDS.filter((c) => progress.flashcardStatus[c.id] === 'review').length;

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-sky-700 mb-1">Active Recall & Reference</p>
          <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">Revision Hub</h1>
          <p className="text-sm text-slate-600 mt-1">
            Review core definitions with flashcards, verify equations on the formula sheet, and resolve missed quiz items.
          </p>
        </div>

        <div className="inline-flex p-1 bg-slate-100 rounded-lg self-start md:self-auto">
          <button
            onClick={() => setActiveTab('flashcards')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'flashcards' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Flashcards ({knownCount}/{FLASHCARDS.length})
          </button>
          <button
            onClick={() => setActiveTab('formulas')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'formulas' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Formula Sheet
          </button>
          <button
            onClick={() => setActiveTab('weak-spots')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'weak-spots' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Weak Spots ({missedQuestions.length})
          </button>
        </div>
      </div>

      {/* Module Filter (shared across Flashcards & Formulas) */}
      {activeTab !== 'weak-spots' && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => {
                setModuleFilter('all');
                setCardIndex(0);
                setIsFlipped(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                moduleFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              All Modules
            </button>
            {CURRICULUM_MODULES.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setModuleFilter(m.id);
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  moduleFilter === m.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                0{m.order}. {m.title}
              </button>
            ))}
          </div>

          {activeTab === 'flashcards' && (
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={reviewOnly}
                onChange={(e) => {
                  setReviewOnly(e.target.checked);
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                className="rounded accent-sky-600"
              />
              Hide already mastered cards ({reviewCount} flagged for review)
            </label>
          )}
        </div>
      )}

      {/* TAB 1: FLASHCARDS */}
      {activeTab === 'flashcards' && (
        <div className="max-w-3xl mx-auto space-y-5">
          {currentCard ? (
            <>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  Card {safeIndex + 1} of {filteredCards.length} ·{' '}
                  {CURRICULUM_MODULES.find((m) => m.id === currentCard.moduleId)?.title}
                </span>
                <span className="font-medium text-slate-700">
                  Status:{' '}
                  {progress.flashcardStatus[currentCard.id] === 'known'
                    ? 'Mastered'
                    : progress.flashcardStatus[currentCard.id] === 'review'
                      ? 'Flagged for Review'
                      : 'Unreviewed'}
                </span>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => setIsFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsFlipped((f) => !f);
                  }
                }}
                className="min-h-[240px] bg-white border border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:border-sky-400 transition-colors select-none"
              >
                <span className="text-xs font-medium text-sky-700 mb-3">
                  {isFlipped ? 'Answer & Key Concept (Click to Flip)' : 'Prompt (Click to Reveal Answer)'}
                </span>
                {!isFlipped ? (
                  <p className="text-lg md:text-xl font-medium text-slate-900 max-w-xl leading-relaxed">
                    {currentCard.front}
                  </p>
                ) : (
                  <div className="space-y-4 max-w-xl">
                    <p className="text-sm md:text-base text-slate-800 leading-relaxed">{currentCard.back}</p>
                    {currentCard.formula && (
                      <div className="inline-block px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-base font-semibold text-slate-900 math-formula">
                        {currentCard.formula}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrevCard}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Previous
                  </button>
                  <button
                    onClick={handleNextCard}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Next
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleRandomCard}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    Random
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      onSetFlashcardStatus(currentCard.id, 'review');
                      handleNextCard();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Needs Review
                  </button>
                  <button
                    onClick={() => {
                      onSetFlashcardStatus(currentCard.id, 'known');
                      handleNextCard();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Mastered
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
              <BookMarked className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="text-sm font-medium text-slate-900">
                All flashcards in this filter are marked as mastered!
              </p>
              <button
                onClick={() => setReviewOnly(false)}
                className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors"
              >
                Show All Flashcards
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FORMULA & CONSTANTS SHEET */}
      {activeTab === 'formulas' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Electrostatics Equations & Physical Constants ({filteredFormulas.length})
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={formulaSearch}
                onChange={(e) => setFormulaSearch(e.target.value)}
                placeholder="Search formula or unit..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <th className="py-3 px-4">Concept</th>
                  <th className="py-3 px-4">Equation / Value</th>
                  <th className="py-3 px-4">SI Unit</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Physical Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFormulas.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">{entry.name}</td>
                    <td className="py-3 px-4 text-sm font-semibold text-sky-900 math-formula whitespace-nowrap">
                      {entry.equation}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">{entry.siUnit}</td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{entry.quantityType}</td>
                    <td className="py-3 px-4 text-slate-600 min-w-[220px]">{entry.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: WEAK SPOTS, EXAM HISTORY & PROGRESS MANAGEMENT */}
      {activeTab === 'weak-spots' && (
        <div className="space-y-6">
          {/* Missed Questions Queue */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Missed Quiz Questions Queue ({missedQuestions.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Answer a queued question correctly below to remove it from your weak-spot list.
                </p>
              </div>
            </div>

            {missedQuestions.length === 0 ? (
              <div className="p-6 bg-slate-50 border border-slate-200 rounded-lg text-center text-xs text-slate-600">
                No missed questions right now. Take module quizzes or the Mastery Exam to identify any topics needing reinforcement.
              </div>
            ) : (
              <div className="space-y-4">
                {missedQuestions.map((q) => {
                  const chosen = retryChoices[q.id];
                  const isCorrect = chosen === q.correctIndex;
                  return (
                    <div key={q.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                      <p className="text-sm font-medium text-slate-900">{q.question}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {q.options.map((opt, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setRetryChoices((prev) => ({ ...prev, [q.id]: idx }));
                              if (idx === q.correctIndex) {
                                window.setTimeout(() => onRetryClearedQuestion(q.id), 1200);
                              }
                            }}
                            className={`text-left px-3 py-2 text-xs rounded-lg border transition-colors ${
                              chosen === idx
                                ? idx === q.correctIndex
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium'
                                  : 'bg-rose-50 border-rose-400 text-rose-950'
                                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {chosen !== undefined && (
                        <div className="text-xs text-slate-700">
                          <strong>{isCorrect ? 'Cleared! ' : 'Review: '}</strong>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mastery Exam History */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">Mastery Exam History</h2>
            {progress.examHistory.length === 0 ? (
              <p className="text-xs text-slate-500">No Mastery Exam attempts recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4">Date</th>
                      <th className="py-2 pr-4">Score</th>
                      <th className="py-2 pr-4">Percentage</th>
                      <th className="py-2">Time Taken</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {progress.examHistory.map((attempt) => (
                      <tr key={attempt.id}>
                        <td className="py-2 pr-4 font-sans text-slate-700">
                          {new Date(attempt.dateIso).toLocaleDateString()}
                        </td>
                        <td className="py-2 pr-4 text-slate-900">
                          {attempt.score} / {attempt.total}
                        </td>
                        <td className="py-2 pr-4 font-semibold text-slate-900">{attempt.percentage}%</td>
                        <td className="py-2 text-slate-600">{attempt.durationSeconds}s</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Reset Saved Progress */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Local Progress Storage</h2>
              <p className="text-xs text-slate-500">
                All lesson completions, quiz scores, problem checks, and flashcard states are saved in your browser.
              </p>
            </div>
            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Reset Progress
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs text-rose-700 font-medium">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Confirm clear all?
                </span>
                <button
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
                >
                  Yes, Reset
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
