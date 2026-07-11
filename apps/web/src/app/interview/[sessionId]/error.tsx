"use client";

import Link from "next/link";

export default function Error({ error }: { error: Error }) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center space-y-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
          Something went wrong
        </h2>
        <p className="text-sm text-red-600 dark:text-red-400">{error.message}</p>
        <Link
          href="/"
          className="inline-block text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
