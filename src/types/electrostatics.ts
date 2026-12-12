export type ModuleId =
  | 'charge-basics'
  | 'coulombs-law'
  | 'electric-field'
  | 'electric-potential'
  | 'gauss-law'
  | 'capacitors';

export type NavSection =
  | 'curriculum'
  | 'simulations'
  | 'problems'
  | 'quizzes'
  | 'revision'
  | 'exam';

export interface LessonFormula {
  label: string;
  equation: string;
  variables: string;
}

export interface LessonSection {
  id: string;
  title: string;
  summary: string;
  body: string[];
  formulas?: LessonFormula[];
  keyTakeaway: string;
}

export interface InlineCheck {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CurriculumModule {
  id: ModuleId;
  order: number;
  title: string;
  subtitle: string;
  durationMinutes: number;
  difficulty: 'Foundation' | 'Intermediate' | 'Advanced';
  objectives: string[];
  sections: LessonSection[];
  inlineChecks: InlineCheck[];
  simulationTitle: string;
  simulationDescription: string;
}

export interface QuizQuestion {
  id: string;
  moduleId: ModuleId;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  type: 'conceptual' | 'quantitative';
}

export interface NumericalProblem {
  id: string;
  moduleId: ModuleId;
  title: string;
  difficulty: 'Standard' | 'Challenge';
  prompt: string;
  given: string[];
  targetVariable: string;
  unit: string;
  expectedValue: number;
  tolerancePercent: number;
  hint: string;
  solutionSteps: string[];
}

export interface Flashcard {
  id: string;
  moduleId: ModuleId;
  front: string;
  back: string;
  formula?: string;
}

export interface FormulaEntry {
  id: string;
  moduleId: ModuleId;
  name: string;
  equation: string;
  siUnit: string;
  quantityType: 'Scalar' | 'Vector' | 'Constant';
  notes: string;
}

export interface ExamAttempt {
  id: string;
  dateIso: string;
  score: number;
  total: number;
  percentage: number;
  durationSeconds: number;
}

export interface QuestProgress {
  completedLessons: ModuleId[];
  completedSections: string[];
  inlineChecksSolved: string[];
  quizBestScores: Partial<Record<ModuleId, { score: number; total: number }>>;
  missedQuestionIds: string[];
  solvedProblemIds: string[];
  flashcardStatus: Record<string, 'known' | 'review'>;
  examHistory: ExamAttempt[];
  lastVisitedModule: ModuleId | null;
}
