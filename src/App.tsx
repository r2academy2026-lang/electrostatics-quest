import { useCallback, useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { CurriculumOverview } from './components/curriculum/CurriculumOverview';
import { ModuleLessonView } from './components/curriculum/ModuleLessonView';
import { SimulationHub } from './components/simulations/SimulationHub';
import { ProblemLabView } from './components/problems/ProblemLabView';
import { QuizView } from './components/quizzes/QuizView';
import { RevisionHubView } from './components/revision/RevisionHubView';
import { CURRICULUM_MODULES } from './data/curriculum';
import { useQuestProgress } from './hooks/useQuestProgress';
import { ModuleId, NavSection } from './types/electrostatics';

const VALID_MODULE_IDS = new Set<ModuleId>(CURRICULUM_MODULES.map((m) => m.id));

interface RouteState {
  navSection: NavSection;
  selectedLessonId: ModuleId | null;
  activeSimModuleId: ModuleId;
  activeQuizModuleId: ModuleId;
  quizMode: 'module' | 'exam';
}

function isModuleId(value: string | undefined): value is ModuleId {
  return Boolean(value && VALID_MODULE_IDS.has(value as ModuleId));
}

function parseHashRoute(hashStr: string): RouteState {
  const cleaned = hashStr.replace(/^#\/?/, '').trim();
  const [segment, sub] = cleaned.split('/');

  switch (segment) {
    case 'lessons':
      return {
        navSection: 'curriculum',
        selectedLessonId: isModuleId(sub) ? sub : 'charge-basics',
        activeSimModuleId: isModuleId(sub) ? sub : 'charge-basics',
        activeQuizModuleId: 'charge-basics',
        quizMode: 'module',
      };
    case 'simulations':
      return {
        navSection: 'simulations',
        selectedLessonId: null,
        activeSimModuleId: isModuleId(sub) ? sub : 'charge-basics',
        activeQuizModuleId: 'charge-basics',
        quizMode: 'module',
      };
    case 'problems':
      return {
        navSection: 'problems',
        selectedLessonId: null,
        activeSimModuleId: 'charge-basics',
        activeQuizModuleId: 'charge-basics',
        quizMode: 'module',
      };
    case 'quizzes':
      return {
        navSection: 'quizzes',
        selectedLessonId: null,
        activeSimModuleId: 'charge-basics',
        activeQuizModuleId: isModuleId(sub) ? sub : 'charge-basics',
        quizMode: 'module',
      };
    case 'exam':
      return {
        navSection: 'quizzes',
        selectedLessonId: null,
        activeSimModuleId: 'charge-basics',
        activeQuizModuleId: 'charge-basics',
        quizMode: 'exam',
      };
    case 'revision':
      return {
        navSection: 'revision',
        selectedLessonId: null,
        activeSimModuleId: 'charge-basics',
        activeQuizModuleId: 'charge-basics',
        quizMode: 'module',
      };
    default:
      return {
        navSection: 'curriculum',
        selectedLessonId: null,
        activeSimModuleId: 'charge-basics',
        activeQuizModuleId: 'charge-basics',
        quizMode: 'module',
      };
  }
}

function buildHashPath(state: RouteState): string {
  if (state.navSection === 'curriculum') {
    return state.selectedLessonId ? `#/lessons/${state.selectedLessonId}` : '#/curriculum';
  }
  if (state.navSection === 'simulations') {
    return `#/simulations/${state.activeSimModuleId}`;
  }
  if (state.navSection === 'problems') {
    return '#/problems';
  }
  if (state.navSection === 'quizzes') {
    return state.quizMode === 'exam' ? '#/exam' : `#/quizzes/${state.activeQuizModuleId}`;
  }
  if (state.navSection === 'revision') {
    return '#/revision';
  }
  return '#/curriculum';
}

export default function App() {
  const initial = typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : parseHashRoute('');
  const [navSection, setNavSection] = useState<NavSection>(initial.navSection);
  const [selectedLessonId, setSelectedLessonId] = useState<ModuleId | null>(initial.selectedLessonId);
  const [activeSimModuleId, setActiveSimModuleId] = useState<ModuleId>(initial.activeSimModuleId);
  const [activeQuizModuleId, setActiveQuizModuleId] = useState<ModuleId>(initial.activeQuizModuleId);
  const [quizMode, setQuizMode] = useState<'module' | 'exam'>(initial.quizMode);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const {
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
  } = useQuestProgress();

  const syncHash = useCallback((next: RouteState) => {
    if (typeof window === 'undefined') return;
    const nextHash = buildHashPath(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/curriculum');
    }
    const handleHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      setNavSection(parsed.navSection);
      setSelectedLessonId(parsed.selectedLessonId);
      setActiveSimModuleId(parsed.activeSimModuleId);
      setActiveQuizModuleId(parsed.activeQuizModuleId);
      setQuizMode(parsed.quizMode);
      setMobileMenuOpen(false);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const openLesson = (id: ModuleId) => {
    setSelectedLessonId(id);
    setNavSection('curriculum');
    setLastVisitedModule(id);
    setMobileMenuOpen(false);
    syncHash({
      navSection: 'curriculum',
      selectedLessonId: id,
      activeSimModuleId,
      activeQuizModuleId,
      quizMode,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSimulation = (id: ModuleId) => {
    setActiveSimModuleId(id);
    setNavSection('simulations');
    setMobileMenuOpen(false);
    syncHash({
      navSection: 'simulations',
      selectedLessonId: null,
      activeSimModuleId: id,
      activeQuizModuleId,
      quizMode,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openModuleQuiz = (id: ModuleId) => {
    setActiveQuizModuleId(id);
    setQuizMode('module');
    setNavSection('quizzes');
    setMobileMenuOpen(false);
    syncHash({
      navSection: 'quizzes',
      selectedLessonId: null,
      activeSimModuleId,
      activeQuizModuleId: id,
      quizMode: 'module',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startMasteryExam = () => {
    setQuizMode('exam');
    setNavSection('quizzes');
    setMobileMenuOpen(false);
    syncHash({
      navSection: 'quizzes',
      selectedLessonId: null,
      activeSimModuleId,
      activeQuizModuleId,
      quizMode: 'exam',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTop = (target: NavSection) => {
    const nextQuizMode = target === 'quizzes' ? 'module' : quizMode;
    const nextLesson = target === 'curriculum' ? null : selectedLessonId;
    if (target === 'curriculum') {
      setSelectedLessonId(null);
    } else if (target === 'quizzes') {
      setQuizMode('module');
    }
    setNavSection(target);
    setMobileMenuOpen(false);
    syncHash({
      navSection: target,
      selectedLessonId: nextLesson,
      activeSimModuleId,
      activeQuizModuleId,
      quizMode: nextQuizMode,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchQuizMode = (nextMode: 'module' | 'exam') => {
    setQuizMode(nextMode);
    syncHash({
      navSection: 'quizzes',
      selectedLessonId: null,
      activeSimModuleId,
      activeQuizModuleId,
      quizMode: nextMode,
    });
  };

  const navItems: Array<{ id: NavSection; label: string }> = [
    { id: 'curriculum', label: 'Curriculum' },
    { id: 'simulations', label: 'Simulations' },
    { id: 'problems', label: 'Problem Lab' },
    { id: 'quizzes', label: 'Quizzes' },
    { id: 'revision', label: 'Revision' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            onClick={() => navigateTop('curriculum')}
            className="text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Electrostatics Quest
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {navItems.map((item) => {
              const isActive =
                item.id === navSection && !(item.id === 'quizzes' && quizMode === 'exam');
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTop(item.id)}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    isActive
                      ? 'text-sky-700 border-sky-600'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={startMasteryExam}
              className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mastery Exam
            </button>

            <button
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigateTop(item.id)}
                className={`block w-full text-left px-3 py-2.5 text-sm font-medium rounded-lg ${
                  navSection === item.id ? 'bg-sky-50 text-sky-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={startMasteryExam}
              className="block w-full text-left px-3 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg mt-2"
            >
              Mastery Exam
            </button>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {navSection === 'curriculum' && selectedLessonId === null && (
          <CurriculumOverview
            progress={progress}
            onOpenLesson={openLesson}
            onOpenSimulation={openSimulation}
            onOpenQuiz={openModuleQuiz}
            onStartExam={startMasteryExam}
          />
        )}

        {navSection === 'curriculum' && selectedLessonId !== null && (
          <ModuleLessonView
            moduleId={selectedLessonId}
            progress={progress}
            onSelectModule={openLesson}
            onBackToCurriculum={() => navigateTop('curriculum')}
            onMarkSectionComplete={markSectionComplete}
            onMarkLessonComplete={markLessonComplete}
            onMarkInlineCheckSolved={markInlineCheckSolved}
            onOpenQuiz={openModuleQuiz}
            onOpenSimulation={openSimulation}
          />
        )}

        {navSection === 'simulations' && (
          <SimulationHub
            activeModuleId={activeSimModuleId}
            onSelectModule={openSimulation}
            onOpenLesson={openLesson}
          />
        )}

        {navSection === 'problems' && (
          <ProblemLabView progress={progress} onMarkProblemSolved={markProblemSolved} />
        )}

        {navSection === 'quizzes' && (
          <QuizView
            mode={quizMode}
            activeModuleId={activeQuizModuleId}
            progress={progress}
            onSelectModule={openModuleQuiz}
            onSwitchMode={handleSwitchQuizMode}
            onRecordModuleQuiz={recordQuizResult}
            onRecordExamAttempt={recordExamAttempt}
          />
        )}

        {navSection === 'revision' && (
          <RevisionHubView
            progress={progress}
            onSetFlashcardStatus={setFlashcardStatus}
            onResetProgress={resetProgress}
            onRetryClearedQuestion={clearMissedQuestion}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Electrostatics Quest · Interactive Physics Laboratory</span>
          <div className="flex items-center gap-4">
            <button onClick={() => navigateTop('curriculum')} className="hover:text-slate-800">
              Curriculum
            </button>
            <button onClick={() => navigateTop('simulations')} className="hover:text-slate-800">
              Simulations
            </button>
            <button onClick={() => navigateTop('problems')} className="hover:text-slate-800">
              Problem Lab
            </button>
            <button onClick={() => navigateTop('revision')} className="hover:text-slate-800">
              Formula Sheet
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
