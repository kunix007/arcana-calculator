"use client";
// The PRD's export event: a visitor copies the result link or the reading text
// (copy_link / copy_text). One control set, rendered with each tool's result;
// the kit's SiteEvents records the export at the press (data-shipsite-export).
import { useEffect, useRef, useState } from "react";

const LABELS = {
  copy_link: { idle: "Copy link", done: "Link copied" },
  copy_text: { idle: "Copy text", done: "Copied" },
} as const;

export function ResultActions({ text }: { text: string }) {
  const [copied, setCopied] = useState<"copy_link" | "copy_text" | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy(kind: "copy_link" | "copy_text") {
    try {
      await navigator.clipboard.writeText(
        kind === "copy_link" ? window.location.href : text,
      );
    } catch {
      return;
    }
    setCopied(kind);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 2000);
  }

  return (
    <p className="ss-result-actions">
      {(Object.keys(LABELS) as Array<keyof typeof LABELS>).map((kind) => (
        <button
          key={kind}
          type="button"
          className="ss-secondary"
          data-shipsite-export={kind}
          onClick={() => copy(kind)}
        >
          {copied === kind ? LABELS[kind].done : LABELS[kind].idle}
        </button>
      ))}
    </p>
  );
}
