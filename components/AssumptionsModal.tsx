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
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-medium text-[var(--foreground)] transition hover:bg-[var(--secondary)]"
      >
        <Info className="h-3.5 w-3.5 text-[var(--primary)]" />
        Model Assumptions
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Modelled Assumptions &amp; Citations</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1 hover:bg-[var(--muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-xs text-[var(--muted-foreground)]">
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
