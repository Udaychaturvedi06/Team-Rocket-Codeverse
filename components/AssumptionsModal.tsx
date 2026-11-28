"use client";

import { useState } from "react";
import { Info, X } from "lucide-react";

interface AssumptionsModalProps {
  assumptions: string[];
}

export function AssumptionsModal({ assumptions }: AssumptionsModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-semibold text-[var(--foreground)] shadow-xs transition hover:bg-[var(--secondary)]"
      >
        <Info className="h-3.5 w-3.5 text-[var(--primary)]" />
        Assumptions
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Modelled Assumptions and Citations"
        >
          <div className="max-h-[82vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 className="flex items-center gap-2 text-base font-bold">
                <Info className="h-4 w-4 text-[var(--primary)]" />
                Modelled Assumptions &amp; Citations
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assumptions modal"
                className="rounded-lg p-1.5 text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-4 list-disc space-y-2.5 pl-5 text-xs leading-relaxed text-[var(--muted-foreground)]">
              {assumptions.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
