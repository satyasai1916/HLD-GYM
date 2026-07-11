import { clsx } from "clsx";
import type { Report } from "@hldgym/schemas";

const LEVEL_DESCRIPTIONS: Record<string, string> = {
  Principal: "Exceptional. Principal-level system design depth.",
  Staff: "Strong candidate. Staff-level thinking across all dimensions.",
  Senior: "Solid candidate. Ready for senior system design rounds.",
  Mid: "Mid-level. Strong foundation, needs more depth in key areas.",
  Junior: "Early stage. Keep practising — focus on architecture and tradeoffs.",
};

const STEP_NAMES: Record<number, string> = {
  1: "Requirements", 2: "Functional", 3: "NFR", 4: "Scale", 5: "Entities",
  6: "Architecture", 7: "Services", 8: "APIs", 9: "Database", 10: "Data Flow",
  11: "Caching", 12: "Reliability", 13: "Security", 14: "Observability", 15: "Tradeoffs",
};

function scoreColor(score: number) {
  if (score >= 7) return "bg-emerald-500";
  if (score >= 5) return "bg-amber-400";
  return "bg-red-400";
}

export function ScoreCard({ report }: { report: Report }) {
  const levelColor =
    report.final_score >= 80
      ? "text-emerald-600 dark:text-emerald-400"
      : report.final_score >= 55
        ? "text-amber-600 dark:text-amber-400"
        : "text-red-600 dark:text-red-400";

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 text-center">
        <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Final Score</p>
        <div className="text-6xl font-bold text-slate-900 dark:text-slate-100">
          {report.final_score}
          <span className="text-2xl font-normal text-slate-400">/100</span>
        </div>
        <div className={clsx("text-xl font-semibold mt-2", levelColor)}>{report.level}</div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {LEVEL_DESCRIPTIONS[report.level]}
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-3">{report.summary}</p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
          Step-by-Step Scores
        </h3>
        <div className="space-y-2">
          {report.steps.map((step) => (
            <div key={step.step_number} className="flex items-center gap-3">
              <span className="text-xs text-slate-500 w-28 shrink-0 truncate">
                {STEP_NAMES[step.step_number] ?? `Step ${step.step_number}`}
              </span>
              <div className="flex-1 bg-slate-100 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                {step.score != null && (
                  <div
                    className={clsx("h-2 rounded-full transition-all", scoreColor(step.score))}
                    style={{ width: `${(step.score / 10) * 100}%` }}
                  />
                )}
              </div>
              <span className="text-xs font-mono text-slate-600 dark:text-slate-400 w-8 text-right shrink-0">
                {step.score != null ? step.score.toFixed(1) : "—"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
