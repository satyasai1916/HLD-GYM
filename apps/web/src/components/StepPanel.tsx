"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const MermaidRenderer = dynamic(
  () => import("./MermaidRenderer").then((m) => m.MermaidRenderer),
  { ssr: false, loading: () => <div className="h-20 animate-pulse bg-slate-100 dark:bg-slate-700 rounded-lg" /> },
);

const STEP_DESCRIPTIONS: Record<number, string> = {
  1: "Ask your clarifying questions. What do you need to know before designing anything?",
  2: "Define the core features the system must support. What are the must-haves vs nice-to-haves?",
  3: "Define the non-functional requirements: latency, availability, consistency, scale targets.",
  4: "Estimate the scale: DAU, QPS, storage. Show your arithmetic.",
  5: "Identify the core entities and their relationships.",
  6: "Sketch the high-level architecture. What are the major components and how do they connect?",
  7: "Break down the system into services. What is each service's responsibility?",
  8: "Define the key APIs (REST endpoints) and event contracts (Kafka topics / event schemas).",
  9: "Choose your databases. Justify each choice based on access patterns and data model.",
  10: "Trace the data flow for the primary use case end-to-end. Include retry and failure scenarios.",
  11: "Design the caching strategy. What to cache, for how long, and how to invalidate.",
  12: "Design for reliability. How does the system handle failures, replication, and degradation?",
  13: "Address security: authentication, authorisation, encryption, secrets management, PII.",
  14: "Design observability: metrics, logs, tracing, dashboards, and alerts.",
  15: "Discuss tradeoffs. What did you sacrifice? What alternatives did you consider and reject?",
};

function extractMermaid(text: string): string | null {
  const match = text.match(/```mermaid\s*([\s\S]*?)```/);
  return match ? match[1].trim() : null;
}

interface StepPanelProps {
  stepNumber: number;
  stepName: string;
  onSubmit: (answer: string, timeSeconds: number) => Promise<void>;
  isLoading: boolean;
}

export function StepPanel({ stepNumber, stepName, onSubmit, isLoading }: StepPanelProps) {
  const [answer, setAnswer] = useState("");
  const [startTime] = useState(() => Date.now());
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setAnswer("");
    textareaRef.current?.focus();
  }, [stepNumber]);

  const mermaidCode = stepNumber === 6 ? extractMermaid(answer) : null;

  async function handleSubmit() {
    if (answer.trim().length < 10) return;
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    await onSubmit(answer, elapsed);
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
            Step {stepNumber} of 15
          </span>
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{stepName}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {STEP_DESCRIPTIONS[stepNumber]}
        </p>
      </div>

      {stepNumber === 6 && (
        <p className="text-xs text-slate-500 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2">
          Tip: Include a Mermaid diagram using{" "}
          <code className="font-mono text-indigo-600 dark:text-indigo-400">```mermaid</code> fences
          — it will render as you type.
        </p>
      )}

      {mermaidCode && (
        <MermaidRenderer chart={mermaidCode} id={`step-${stepNumber}`} />
      )}

      <div className="relative">
        <textarea
          ref={textareaRef}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Type your answer here…"
          rows={10}
          maxLength={10000}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-4 text-sm text-slate-900 dark:text-slate-100 font-mono resize-y min-h-[200px] max-h-[60vh] focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label={`Answer for step ${stepNumber}: ${stepName}`}
          disabled={isLoading}
        />
        <span className="absolute bottom-3 right-3 text-xs text-slate-400">
          {answer.length.toLocaleString()} / 10,000
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handleSubmit}
          disabled={isLoading || answer.trim().length < 10}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors flex items-center gap-2"
        >
          {isLoading && (
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          )}
          {isLoading ? "Analysing…" : "Analyse Answer"}
        </button>
        {isLoading && (
          <p className="text-xs text-slate-500">Evaluating your answer — this takes 5–15 seconds…</p>
        )}
      </div>
    </div>
  );
}
