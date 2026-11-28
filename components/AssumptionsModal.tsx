"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { UI_TEXT, type Lang } from "@/lib/i18n";
import { Info, X } from "lucide-react";

interface AssumptionsModalProps {
  assumptions: string[];
  lang?: Lang;
}

export function AssumptionsModal({ assumptions, lang = "en" }: AssumptionsModalProps) {
  const t = UI_TEXT[lang];
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.assumptions}
        className="group inline-flex h-9 cursor-pointer items-center gap-2 rounded-full bg-[#e7efe2] p-[3px] text-xs font-semibold text-[#142216] shadow-[4px_4px_10px_#c4d1bd,-4px_-4px_10px_#ffffff] transition-all duration-200 hover:scale-[1.02] active:scale-[0.97] active:shadow-[inset_2px_2px_5px_#c4d1bd,inset_-2px_-2px_5px_#ffffff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] dark:bg-[#132017] dark:text-[#eef5ee] dark:shadow-[4px_4px_10px_#070d09,-4px_-4px_10px_#1f3325] dark:active:shadow-[inset_2px_2px_5px_#070d09,inset_-2px_-2px_5px_#1f3325] sm:h-11 sm:p-[4px] sm:pr-4"
      >
        <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-[#e7efe2] text-[var(--primary)] shadow-[3px_3px_7px_#c4d1bd,-3px_-3px_7px_#ffffff] transition-transform duration-200 group-hover:scale-105 dark:bg-[#132017] dark:shadow-[3px_3px_7px_#070d09,-3px_-3px_7px_#1f3325] sm:h-[34px] sm:w-[34px]">
          <Info className="h-4 w-4" />
        </span>
        <span className="hidden whitespace-nowrap sm:inline">{t.assumptions}</span>
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setOpen(false)}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
                role="dialog"
                aria-modal="true"
                aria-label="Modelled Assumptions and Citations"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }}
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  onClick={(e) => e.stopPropagation()}
                  className="glass-surface max-h-[82vh] w-full max-w-lg overflow-y-auto rounded-2xl border !bg-white/92 p-6 shadow-2xl dark:!bg-[#0d160f]/92"
                >
                  <div className="flex items-center justify-between border-b border-[var(--border)] pb-3.5">
                    <h3 className="flex items-center gap-2 text-base font-bold text-[var(--foreground)]">
                      <Info className="h-4 w-4 text-[var(--primary)]" />
                      {t.assumptionsTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label="Close assumptions modal"
                      className="cursor-pointer rounded-lg p-1.5 text-[var(--foreground)]/70 transition hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <ul className="mt-4 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-[var(--foreground)]/85">
                    {assumptions.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
