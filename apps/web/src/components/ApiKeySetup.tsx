"use client";

import { useEffect, useState } from "react";
import { clsx } from "clsx";

export function ApiKeySetup({ shake }: { shake?: boolean }) {
  const [provider, setProvider] = useState("openai");
  const [key, setKey] = useState("");
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setProvider(localStorage.getItem("hldgym:aiProvider") ?? "openai");
    const stored = localStorage.getItem("hldgym:apiKey") ?? "";
    setKey(stored);
    setSaved(!!stored);
    if (!stored) setOpen(true);
  }, []);

  function save() {
    localStorage.setItem("hldgym:aiProvider", provider);
    localStorage.setItem("hldgym:apiKey", key);
    setSaved(true);
  }

  function clear() {
    localStorage.removeItem("hldgym:apiKey");
    setKey("");
    setSaved(false);
  }

  return (
    <div
      className={clsx(
        "rounded-xl border p-4 mb-6 transition-all",
        "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800",
        shake && !saved && "animate-bounce border-red-400",
      )}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm">AI Provider Setup</span>
          {saved ? (
            <span className="text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 px-2 py-0.5 rounded-full">
              Key saved
            </span>
          ) : (
            <span className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 px-2 py-0.5 rounded-full">
              No key — required to start
            </span>
          )}
        </div>
        <span className="text-slate-400 text-sm">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="mt-4 space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Your key is stored in <code>localStorage</code> only and sent directly to the AI
            provider — it never touches HLDGym servers.
          </p>
          <div className="flex gap-3">
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 bg-white dark:bg-slate-700"
            >
              <option value="openai">OpenAI (gpt-4o)</option>
              <option value="anthropic">Anthropic (claude-sonnet-4-5)</option>
              <option value="gemini">Gemini (gemini-1.5-pro)</option>
            </select>
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="sk-... or api key"
              className="flex-1 text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 bg-white dark:bg-slate-700"
              onKeyDown={(e) => e.key === "Enter" && save()}
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={save}
              className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Save
            </button>
            {saved && (
              <button
                onClick={clear}
                className="text-sm text-slate-500 hover:text-red-500 px-4 py-2 rounded-lg transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
