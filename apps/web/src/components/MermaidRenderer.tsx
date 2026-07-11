"use client";

import { useEffect, useRef } from "react";

interface MermaidRendererProps {
  chart: string;
  id: string;
}

export function MermaidRenderer({ chart, id }: MermaidRendererProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || !chart.trim()) return;

    let cancelled = false;

    async function render() {
      const mermaid = (await import("mermaid")).default;
      const DOMPurify = (await import("dompurify")).default;

      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "default",
      });

      try {
        const { svg } = await mermaid.render(`mermaid-${id}`, chart);
        if (!cancelled && ref.current) {
          ref.current.innerHTML = DOMPurify.sanitize(svg, {
            USE_PROFILES: { svg: true, svgFilters: true },
          });
        }
      } catch {
        if (!cancelled && ref.current) {
          ref.current.innerHTML =
            '<p class="text-xs text-red-500 p-2">Invalid Mermaid syntax</p>';
        }
      }
    }

    render();
    return () => { cancelled = true; };
  }, [chart, id]);

  return (
    <div
      ref={ref}
      className="mermaid-container rounded-lg border border-slate-200 dark:border-slate-700 p-3 my-2 overflow-x-auto"
      aria-label="Architecture diagram"
    />
  );
}
