"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useInterviewStore } from "@/lib/store";
import { ProgressBar } from "@/components/ProgressBar";
import { StepPanel } from "@/components/StepPanel";
import { FeedbackPanel } from "@/components/FeedbackPanel";
import Link from "next/link";

const STEP_NAMES: Record<number, string> = {
  1: "Requirement Clarification", 2: "Functional Requirements",
  3: "Non-Functional Requirements", 4: "Scale Estimation",
  5: "Core Entities", 6: "High-Level Architecture",
  7: "Service Decomposition", 8: "APIs and Event Contracts",
  9: "Database Selection", 10: "Data Flow",
  11: "Caching", 12: "Reliability",
  13: "Security", 14: "Observability",
  15: "Tradeoffs",
};

export default function InterviewPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const router = useRouter();
  const [initialized, setInitialized] = useState(false);

  const {
    session,
    problem,
    completedSteps,
    currentFeedback,
    isEvaluating,
    error,
    initSession,
    submitAnswer,
    continueToNextStep,
    reviseAnswer,
    clearError,
  } = useInterviewStore();

  useEffect(() => {
    initSession(sessionId).then(() => setInitialized(true));
  }, [sessionId, initSession]);

  useEffect(() => {
    if (session?.status === "completed") {
      router.push(`/report/${sessionId}`);
    }
  }, [session?.status, sessionId, router]);

  if (!initialized || !session || !problem) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-2">
          <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto" />
          <p className="text-sm text-slate-500">Loading your interview…</p>
        </div>
      </div>
    );
  }

  const currentStep = session.current_step;
  const stepName = STEP_NAMES[currentStep] ?? `Step ${currentStep}`;
  const stepScores = Object.fromEntries(
    completedSteps.map((s) => [s.step_number, s.score])
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link href="/" className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
            ← Problems
          </Link>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            {problem.title}
          </h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">
            Step {currentStep} of 15
          </p>
        </div>
      </div>

      <ProgressBar
        currentStep={currentStep}
        completedSteps={completedSteps.map((s) => s.step_number)}
        stepScores={stepScores}
      />

      {/* Problem statement (collapsible after step 1) */}
      {currentStep === 1 && (
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Problem Statement
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">
            {problem.statement}
          </p>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 p-3 flex items-start gap-2">
          <p className="text-sm text-red-700 dark:text-red-300 flex-1">{error}</p>
          <button onClick={clearError} className="text-red-400 hover:text-red-600 text-xs">✕</button>
        </div>
      )}

      {currentFeedback ? (
        <FeedbackPanel
          feedback={currentFeedback}
          stepName={stepName}
          onContinue={() => {
            continueToNextStep();
          }}
          onRevise={reviseAnswer}
        />
      ) : (
        <StepPanel
          stepNumber={currentStep}
          stepName={stepName}
          onSubmit={submitAnswer}
          isLoading={isEvaluating}
        />
      )}
    </div>
  );
}
