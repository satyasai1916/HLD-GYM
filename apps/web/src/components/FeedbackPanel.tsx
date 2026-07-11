"use client";

import { clsx } from "clsx";
import { useState } from "react";
import type { StepFeedback } from "@hldgym/schemas";

interface FeedbackPanelProps {
  feedback: StepFeedback;
  stepName: string;
  onContinue: () => void;
  onRevise: () => void;
}

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 7
      ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950"
      : score >= 5
        ? "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950"
        : "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950";
  return (
    <div className={clsx("inline-flex items-baseline gap-1 px-3 py-1 rounded-lg font-bold", color)}>
      <span className="text-3xl">{score.toFixed(1)}</span>
      <span className="text-sm font-normal">/ 10</span>
    </div>
  );
}

export function FeedbackPanel({ feedback, stepName, onContinue, onRevise }: FeedbackPanelProps) {
  const [showFollowUp, setShowFollowUp] = useState(false);

  if (feedback.degraded) {
    return (
      <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950 p-5 mt-4">
        <p className="text-sm text-amber-700 dark:text-amber-300">
          Evaluation temporarily unavailable. Your answer has been saved — you can continue to the
          next step.
        </p>
        <button
          onClick={onContinue}
          className="mt-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
        >
          Continue
        </button>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 mt-4 space-y-4"
      aria-live="polite"
    >
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wide font-medium mb-1">
            {stepName}
          </p>
          <ScoreBadge score={feedback.score} />
        </div>
        {!feedback.ready_to_continue && (
          <span className="text-xs bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300 px-3 py-1 rounded-full">
            Consider revising
          </span>
        )}
      </div>

      {feedback.strengths.length > 0 && (
        <section>
          <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide mb-1.5">
            Strengths
          </h4>
          <ul className="space-y-1">
            {feedback.strengths.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                <span className="text-emerald-500 mt-0.5">✓</span>
                {s}
              </li>
            ))}
          </ul>
        </section>
      )}

      {feedback.missing_points.length > 0 && (
        <section>
          <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-1.5">
            Missing Points
          </h4>
          <ul className="space-y-1">
            {feedback.missing_points.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                <span className="text-amber-500 mt-0.5">△</span>
                {s}
              </li>
            ))}
          </ul>
        </section>
      )}

      {feedback.suggestions.length > 0 && (
        <section>
          <h4 className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 uppercase tracking-wide mb-1.5">
            Suggestions
          </h4>
          <ul className="space-y-1">
            {feedback.suggestions.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                <span className="text-indigo-500 mt-0.5">→</span>
                {s}
              </li>
            ))}
          </ul>
        </section>
      )}

      {feedback.reference_concepts.length > 0 && (
        <section>
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
            Reference Concepts
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {feedback.reference_concepts.map((c, i) => (
              <span
                key={i}
                className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full"
              >
                {c}
              </span>
            ))}
          </div>
        </section>
      )}

      {feedback.follow_up_questions.length > 0 && (
        <section>
          <button
            onClick={() => setShowFollowUp((v) => !v)}
            className="text-xs font-semibold text-slate-500 uppercase tracking-wide hover:text-slate-700 dark:hover:text-slate-300"
          >
            Follow-up Questions {showFollowUp ? "▲" : "▼"}
          </button>
          {showFollowUp && (
            <ul className="mt-1.5 space-y-1">
              {feedback.follow_up_questions.map((q, i) => (
                <li
                  key={i}
                  className="text-sm italic text-slate-600 dark:text-slate-400 pl-3 border-l-2 border-slate-200 dark:border-slate-600"
                >
                  {q}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="flex gap-3 pt-2">
        <button
          onClick={onContinue}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
        >
          {feedback.ready_to_continue ? "Continue →" : "Continue Anyway →"}
        </button>
        <button
          onClick={onRevise}
          className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 text-sm px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
        >
          Revise Answer
        </button>
      </div>
    </div>
  );
}
