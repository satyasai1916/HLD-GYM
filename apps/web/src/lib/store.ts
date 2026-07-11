"use client";

import { create } from "zustand";
import type { ProblemDetail, Session, StepFeedback, StepResponse } from "@hldgym/schemas";
import { api } from "./api";

interface InterviewState {
  session: Session | null;
  problem: ProblemDetail | null;
  completedSteps: StepResponse[];
  currentFeedback: StepFeedback | null;
  isEvaluating: boolean;
  error: string | null;

  initSession: (sessionId: string) => Promise<void>;
  submitAnswer: (answer: string, timeSeconds: number) => Promise<void>;
  continueToNextStep: () => void;
  reviseAnswer: () => void;
  clearError: () => void;
}

export const useInterviewStore = create<InterviewState>((set, get) => ({
  session: null,
  problem: null,
  completedSteps: [],
  currentFeedback: null,
  isEvaluating: false,
  error: null,

  async initSession(sessionId: string) {
    try {
      // Fetch session, problem, and prior steps in parallel (steps need sessionId not problem_id)
      const session = await api.getSession(sessionId);
      const [problem, priorSteps] = await Promise.all([
        api.getProblem(session.problem_id),
        api.getSteps(sessionId),
      ]);
      set({ session, problem, completedSteps: priorSteps, currentFeedback: null });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "Failed to load session" });
    }
  },

  async submitAnswer(answer: string, timeSeconds: number) {
    const { session } = get();
    if (!session) return;

    set({ isEvaluating: true, error: null });
    try {
      const stepResponse = await api.submitStep(session.id, {
        step_number: session.current_step,
        answer,
        time_spent_seconds: timeSeconds,
      });

      // Use next_step from the response instead of making a second getSession call.
      // next_step is null when the session is completed.
      const nextStep = stepResponse.next_step ?? session.current_step;
      const isCompleted = stepResponse.next_step == null;

      set((state) => ({
        session: {
          ...session,
          current_step: nextStep,
          status: isCompleted ? "completed" : "in_progress",
        },
        completedSteps: [
          ...state.completedSteps.filter((s) => s.step_number !== stepResponse.step_number),
          stepResponse,
        ],
        currentFeedback: stepResponse.feedback,
        isEvaluating: false,
      }));
    } catch (e) {
      set({
        isEvaluating: false,
        error: e instanceof Error ? e.message : "Evaluation failed",
      });
    }
  },

  continueToNextStep() {
    set({ currentFeedback: null });
  },

  reviseAnswer() {
    set({ currentFeedback: null });
  },

  clearError() {
    set({ error: null });
  },
}));
