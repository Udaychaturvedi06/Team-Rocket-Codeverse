"use client";

import { useState } from "react";
import Link from "next/link";
import { type Lang } from "@/lib/i18n";
import { CropAdvisorPanel } from "@/components/CropAdvisorPanel";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ArrowLeft, Sprout } from "lucide-react";

export default function CropAdvisorPage() {
  const [lang, setLang] = useState<Lang>("en");

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--primary)]" />
              <span className="font-display text-lg font-extrabold tracking-tight">
                AgriTwin
              </span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-xs font-medium text-[var(--muted-foreground)] transition hover:text-[var(--foreground)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Mandi Simulator
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}
              aria-label="Toggle language"
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-bold text-[var(--foreground)] shadow-xs transition hover:bg-[var(--secondary)]"
            >
              <span className={lang === "en" ? "text-[var(--primary)]" : "opacity-60"}>
                EN
              </span>
              <span className="opacity-40">|</span>
              <span className={lang === "hi" ? "text-[var(--primary)]" : "opacity-60"}>
                हिंदी
              </span>
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--secondary)] px-3 py-1 text-xs font-bold text-[var(--primary)]">
            <Sprout className="h-3.5 w-3.5" />
            {lang === "hi" ? "प्री-हार्वेस्ट फसल सलाहकार" : "Pre-Harvest CropAdvisor"}
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            {lang === "hi"
              ? "इस सीज़न कौन-सी फसल सबसे ज़्यादा मुनाफ़ा देगी?"
              : "Which Crop Should You Plant This Season?"}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
            {lang === "hi"
              ? "खेती की लागत, मंडी दूरी और खराबी (NABCONS 2022) घटाकर अनुमानित शुद्ध मुनाफ़ा।"
              : "Ranked by Net Profit per hectare after cultivation cost, transport, and NABCONS 2022 spoilage across LOW / AVG / HIGH price scenarios."}
          </p>
        </div>

        <CropAdvisorPanel lang={lang} />
      </main>
    </div>
  );
}
