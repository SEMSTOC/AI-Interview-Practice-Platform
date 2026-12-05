import { create } from 'zustand';
import { Interview, InterviewCategory, DifficultyLevel, InterviewMode, Question } from '@/types';

interface InterviewStore {
  // Current interview session
  activeInterview: Interview | null;
  currentQuestionIndex: number;
  answers: string[];
  evaluations: Record<number, { score: number; feedback: string }>;

  // Session config
  selectedCategory: InterviewCategory | null;
  selectedDifficulty: DifficultyLevel | null;
  selectedMode: InterviewMode | null;

  // History (last N interviews for quick access)
  recentInterviews: Interview[];

  // Actions
  setCategory: (cat: InterviewCategory) => void;
  setDifficulty: (diff: DifficultyLevel) => void;
  setMode: (mode: InterviewMode) => void;
  startInterview: (interview: Interview) => void;
  submitAnswer: (answer: string, evaluation?: { score: number; feedback: string }) => void;
  nextQuestion: () => void;
  completeInterview: () => void;
  resetSession: () => void;
  addRecentInterview: (interview: Interview) => void;
}

export const useInterviewStore = create<InterviewStore>((set, get) => ({
  activeInterview: null,
  currentQuestionIndex: 0,
  answers: [],
  evaluations: {},
  selectedCategory: null,
  selectedDifficulty: null,
  selectedMode: null,
  recentInterviews: [],

  setCategory: (cat) => set({ selectedCategory: cat }),
  setDifficulty: (diff) => set({ selectedDifficulty: diff }),
  setMode: (mode) => set({ selectedMode: mode }),

  startInterview: (interview) =>
    set({
      activeInterview: interview,
      currentQuestionIndex: 0,
      answers: new Array(interview.questions.length).fill(''),
      evaluations: {},
    }),

  submitAnswer: (answer, evaluation) => {
    const { currentQuestionIndex, answers, evaluations } = get();
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = answer;
    const newEvals = { ...evaluations };
    if (evaluation) {
      newEvals[currentQuestionIndex] = evaluation;
    }
    set({ answers: newAnswers, evaluations: newEvals });
  },

  nextQuestion: () => {
    const { currentQuestionIndex, activeInterview } = get();
    if (activeInterview && currentQuestionIndex < activeInterview.questions.length - 1) {
      set({ currentQuestionIndex: currentQuestionIndex + 1 });
    }
  },

  completeInterview: () => {
    const { activeInterview } = get();
    if (activeInterview) {
      const completed = { ...activeInterview, status: 'completed' as const };
      set(state => ({
        activeInterview: completed,
        recentInterviews: [completed, ...state.recentInterviews].slice(0, 10),
      }));
    }
  },

  resetSession: () =>
    set({
      activeInterview: null,
      currentQuestionIndex: 0,
      answers: [],
      evaluations: {},
      selectedCategory: null,
      selectedDifficulty: null,
      selectedMode: null,
    }),

  addRecentInterview: (interview) =>
    set(state => ({
      recentInterviews: [interview, ...state.recentInterviews].slice(0, 10),
    })),
}));
