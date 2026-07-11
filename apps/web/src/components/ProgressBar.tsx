import { clsx } from "clsx";

const STEP_SHORT = [
  "Req", "Func", "NFR", "Scale", "Entities",
  "Arch", "Services", "APIs", "DB", "Flow",
  "Cache", "Reliability", "Security", "Observability", "Tradeoffs",
];

interface ProgressBarProps {
  currentStep: number;
  completedSteps: number[];
  stepScores: Record<number, number | null>;
}

function stepColor(step: number, current: number, scores: Record<number, number | null>) {
  if (step > current) return "bg-slate-200 dark:bg-slate-700 text-slate-400";
  if (step === current) return "bg-indigo-600 text-white";
  const score = scores[step];
  if (score == null) return "bg-slate-400 text-white";
  if (score >= 7) return "bg-emerald-500 text-white";
  if (score >= 5) return "bg-amber-400 text-white";
  return "bg-red-400 text-white";
}

export function ProgressBar({ currentStep, completedSteps: _, stepScores }: ProgressBarProps) {
  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="flex gap-1 min-w-max mx-auto justify-center">
        {Array.from({ length: 15 }, (_, i) => i + 1).map((step) => (
          <div
            key={step}
            title={`Step ${step}`}
            className={clsx(
              "w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-colors",
              stepColor(step, currentStep, stepScores),
            )}
            aria-label={`Step ${step}${step === currentStep ? " (current)" : step < currentStep ? " (completed)" : ""}`}
          >
            <span className="hidden md:block">{STEP_SHORT[step - 1]?.slice(0, 3)}</span>
            <span className="md:hidden">{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
