import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ForgeStep } from '@/types';
import type {
  AnalyzeResult,
  ConfigAnswers,
  GeneratedQuestions,
  GenerationResult,
  StackSelection,
  StandardsGroup,
} from '@/types';

export type Phase = 'analyze' | 'questions' | 'standards' | 'generate';
export type PhaseStatus = 'idle' | 'loading' | 'error' | 'refusal' | 'clarify';

interface ForgeState {
  currentStep: ForgeStep;
  description: string;
  analysis: AnalyzeResult | null;
  stackSelection: StackSelection | null;
  generatedQuestions: GeneratedQuestions | null;
  configAnswers: ConfigAnswers;
  generatedStandards: StandardsGroup[] | null;
  generationResult: GenerationResult | null;
  generationProgress: string;
  status: Record<Phase, PhaseStatus>;
  errors: Record<Phase, string | null>;

  setCurrentStep: (step: ForgeStep) => void;
  setDescription: (description: string) => void;
  setAnalysis: (analysis: AnalyzeResult | null) => void;
  setStackSelection: (selection: StackSelection | null) => void;
  setGeneratedQuestions: (questions: GeneratedQuestions | null) => void;
  setConfigAnswer: (key: string, value: string | boolean) => void;
  setConfigAnswers: (answers: ConfigAnswers) => void;
  setGeneratedStandards: (standards: StandardsGroup[] | null) => void;
  setGenerationResult: (result: GenerationResult | null) => void;
  setGenerationProgress: (progress: string) => void;
  setStatus: (phase: Phase, status: PhaseStatus) => void;
  setError: (phase: Phase, error: string | null) => void;
  reset: () => void;
}

const initialStatus: Record<Phase, PhaseStatus> = {
  analyze: 'idle',
  questions: 'idle',
  standards: 'idle',
  generate: 'idle',
};

const initialErrors: Record<Phase, string | null> = {
  analyze: null,
  questions: null,
  standards: null,
  generate: null,
};

const initialState = {
  currentStep: ForgeStep.DESCRIBE,
  description: '',
  analysis: null,
  stackSelection: null,
  generatedQuestions: null,
  configAnswers: {} as ConfigAnswers,
  generatedStandards: null,
  generationResult: null,
  generationProgress: '',
  status: initialStatus,
  errors: initialErrors,
};

export const useForgeStore = create<ForgeState>()(
  persist(
    (set) => ({
      ...initialState,

      setCurrentStep: (step) => set({ currentStep: step }),
      setDescription: (description) => set({ description }),
      setAnalysis: (analysis) => set({ analysis }),
      setStackSelection: (selection) => set({ stackSelection: selection }),
      setGeneratedQuestions: (questions) => set({ generatedQuestions: questions }),
      setConfigAnswer: (key, value) =>
        set((state) => ({ configAnswers: { ...state.configAnswers, [key]: value } })),
      setConfigAnswers: (answers) => set({ configAnswers: answers }),
      setGeneratedStandards: (standards) => set({ generatedStandards: standards }),
      setGenerationResult: (result) => set({ generationResult: result }),
      setGenerationProgress: (progress) => set({ generationProgress: progress }),
      setStatus: (phase, status) =>
        set((state) => ({ status: { ...state.status, [phase]: status } })),
      setError: (phase, error) => set((state) => ({ errors: { ...state.errors, [phase]: error } })),
      reset: () => set({ ...initialState }),
    }),
    {
      name: 'project-forge',
      // SSR-safe: fall back to a noop store during prerender (no localStorage on the server).
      storage: createJSONStorage(() =>
        typeof window !== 'undefined'
          ? window.localStorage
          : { getItem: () => null, setItem: () => {}, removeItem: () => {} }
      ),
      // Persist flow inputs so a refresh doesn't re-spend tokens. The large base64
      // generationResult is intentionally excluded.
      partialize: (state) => ({
        currentStep: state.currentStep,
        description: state.description,
        analysis: state.analysis,
        stackSelection: state.stackSelection,
        generatedQuestions: state.generatedQuestions,
        configAnswers: state.configAnswers,
        generatedStandards: state.generatedStandards,
      }),
    }
  )
);
