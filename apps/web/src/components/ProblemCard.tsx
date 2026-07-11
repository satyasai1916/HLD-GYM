"use client";

import { clsx } from "clsx";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ProblemSummary } from "@hldgym/schemas";
import { api, ApiError } from "@/lib/api";

const DIFFICULTY_STYLES = {
  easy: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
  medium: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  hard: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

interface ProblemCardProps {
  problem: ProblemSummary;
}

export function ProblemCard({ problem }: ProblemCardProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    const key = localStorage.getItem("hldgym:apiKey");
    if (!key) {
      setError("Add your AI API key above before starting.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const session = await api.createSession(problem.id);
      router.push(`/interview/${session.id}`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to start interview");
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-slate-900 dark:text-slate-100 leading-snug">
          {problem.title}
        </h3>
        <span
          className={clsx(
            "text-xs font-medium px-2 py-0.5 rounded-full shrink-0",
            DIFFICULTY_STYLES[problem.difficulty as keyof typeof DIFFICULTY_STYLES] ??
              DIFFICULTY_STYLES.medium,
          )}
        >
          {problem.difficulty}
        </span>
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
        {problem.statement}
      </p>

      <div className="flex flex-wrap gap-1">
        {problem.tags.map((tag) => (
          <span
            key={tag}
            className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <button
        onClick={handleStart}
        disabled={loading}
        className="mt-auto w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium py-2 rounded-lg transition-colors"
      >
        {loading ? "Starting…" : "Start Interview"}
      </button>
    </div>
  );
}
