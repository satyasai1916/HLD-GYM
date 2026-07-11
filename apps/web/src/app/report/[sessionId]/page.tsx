import { notFound } from "next/navigation";
import Link from "next/link";
import { ScoreCard } from "@/components/ScoreCard";
import type { Report } from "@hldgym/schemas";

async function getReport(sessionId: string): Promise<Report | null> {
  try {
    const base =
      process.env.API_BASE_URL ??
      process.env.NEXT_PUBLIC_API_BASE_URL ??
      "http://localhost:8000";
    const res = await fetch(`${base}/api/v1/sessions/${sessionId}/report`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const report = await getReport(sessionId);

  if (!report) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/" className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
            ← Problems
          </Link>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            Interview Report
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{report.problem_title}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={undefined}
            className="text-xs border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
            title="Copy report URL to clipboard"
          >
            Share
          </button>
          <Link
            href="/"
            className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700"
          >
            Try Again
          </Link>
        </div>
      </div>

      <ScoreCard report={report} />

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Your Answers</h2>
        {report.steps.map((step) => (
          <details
            key={step.step_number}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            <summary className="px-5 py-3 cursor-pointer flex items-center justify-between">
              <span className="font-medium text-sm">
                Step {step.step_number}: {step.step_name}
              </span>
              <span className="text-sm text-slate-500">
                {step.score != null ? `${step.score.toFixed(1)} / 10` : "—"}
              </span>
            </summary>
            <div className="px-5 pb-5 space-y-3">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Your answer</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {step.answer}
                </p>
              </div>
              {step.feedback && (
                <div>
                  {step.feedback.missing_points.length > 0 && (
                    <div>
                      <p className="text-xs text-amber-600 dark:text-amber-400 uppercase tracking-wide mb-1">
                        Missing
                      </p>
                      <ul className="list-disc list-inside space-y-0.5">
                        {step.feedback.missing_points.map((pt, i) => (
                          <li key={i} className="text-sm text-slate-600 dark:text-slate-400">
                            {pt}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
