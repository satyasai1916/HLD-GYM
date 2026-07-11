import { ProblemCard } from "@/components/ProblemCard";
import { ApiKeySetup } from "@/components/ApiKeySetup";
import type { ProblemSummary } from "@hldgym/schemas";

async function getProblems(): Promise<ProblemSummary[]> {
  try {
    // Prefer API_BASE_URL in Docker (http://api:8000); browser still uses localhost via NEXT_PUBLIC_*
    const base =
      process.env.API_BASE_URL ??
      process.env.NEXT_PUBLIC_API_BASE_URL ??
      "http://localhost:8000";
    const res = await fetch(`${base}/api/v1/problems`, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const problems = await getProblems();

  return (
    <div className="space-y-8">
      <header className="text-center pt-4">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">HLDGym</h1>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          AI-powered system design interview practice — step by step.
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-500">
          Bring your own API key. No data leaves your machine.
        </p>
      </header>

      <ApiKeySetup />

      <section>
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">
          Choose a Problem
        </h2>

        {problems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-600 p-8 text-center">
            <p className="text-slate-500 dark:text-slate-400 text-sm">No problems loaded.</p>
            <code className="block mt-2 text-xs bg-slate-100 dark:bg-slate-800 rounded px-3 py-1.5 inline-block">
              make seed
            </code>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {problems.map((problem) => (
              <ProblemCard key={problem.id} problem={problem} />
            ))}
          </div>
        )}
      </section>

      <footer className="text-center text-xs text-slate-400 dark:text-slate-600 py-4">
        Open source · Bring your own AI key ·{" "}
        <a
          href="https://github.com/satyasai1916/HLD-GYM"
          className="underline hover:text-slate-600"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
      </footer>
    </div>
  );
}
