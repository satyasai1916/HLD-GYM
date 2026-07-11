import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HLDGym — AI-Powered System Design Interview Practice",
  description:
    "Practice high-level system design interviews with AI feedback after every step. Bring your own AI key.",
  openGraph: {
    title: "HLDGym",
    description: "AI-powered HLD interview practice. Step-by-step evaluation.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
        <div className="max-w-5xl mx-auto px-4 py-8">{children}</div>
      </body>
    </html>
  );
}
