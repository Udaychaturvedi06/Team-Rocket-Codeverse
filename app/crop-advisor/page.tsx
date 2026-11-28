"use client";

import { useState } from "react";
import Link from "next/link";
import { UI_TEXT, type Lang } from "@/lib/i18n";
import { CropAdvisorPanel } from "@/components/CropAdvisorPanel";
import { AgriTwinLogo } from "@/components/AgriTwinLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import RallyWordmarkFooter from "@/components/ui/rally-wordmark-footer";
import { ArrowLeft, Sprout } from "lucide-react";

export default function CropAdvisorPage() {
  const [lang, setLang] = useState<Lang>("en");
  const t = UI_TEXT[lang];

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--background)] text-[var(--foreground)]">
      {/* Sticky Frosted Top Navigation */}
      <header className="glass-nav sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
          <AgriTwinLogo />

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-6 text-xs font-medium text-[var(--muted-foreground)] md:flex"
          >
            <Link href="/#about" className="whitespace-nowrap transition hover:text-[var(--foreground)]">
              {t.navAbout}
            </Link>
            <Link href="/#simulator" className="whitespace-nowrap transition hover:text-[var(--foreground)]">
              {t.navSimulator}
            </Link>
            <Link href="/#map" className="whitespace-nowrap transition hover:text-[var(--foreground)]">
              {t.navMap}
            </Link>
            <Link href="/#pooling" className="whitespace-nowrap transition hover:text-[var(--foreground)]">
              {t.navPooling}
            </Link>
            <Link
              href="/crop-advisor"
              className="whitespace-nowrap rounded-full bg-[var(--primary)] px-2.5 py-1 font-semibold text-[var(--primary-foreground)] shadow-xs transition"
            >
              {t.navAdvisor}
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <Link
              href="/"
              aria-label="Back to Mandi Simulator"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--card)]/70 px-2.5 text-xs font-semibold text-[var(--foreground)] md:hidden"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}
              aria-label="Toggle language"
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full bg-[#e7efe2] px-2.5 text-[11px] font-bold text-[#142216] shadow-[4px_4px_10px_#c4d1bd,-4px_-4px_10px_#ffffff] transition hover:scale-[1.02] active:scale-[0.97] dark:bg-[#132017] dark:text-[#eef5ee] dark:shadow-[4px_4px_10px_#070d09,-4px_-4px_10px_#1f3325] sm:h-11 sm:px-3 sm:text-xs"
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

      {/* Ambient Thermal Mesh Backdrop */}
      <div className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute -left-24 top-8 h-[460px] w-[560px] rounded-full opacity-45 dark:opacity-30"
            style={{ background: "radial-gradient(circle, rgba(52,211,153,0.55) 0%, rgba(5,150,105,0.22) 45%, transparent 70%)" }}
          />
          <div
            className="absolute -right-20 top-[28%] h-[500px] w-[500px] rounded-full opacity-40 dark:opacity-25"
            style={{ background: "radial-gradient(circle, rgba(251,191,36,0.55) 0%, rgba(217,119,6,0.2) 48%, transparent 70%)" }}
          />
          <div
            className="absolute left-[20%] bottom-[-60px] h-[440px] w-[560px] rounded-full opacity-40 dark:opacity-25"
            style={{ background: "radial-gradient(circle, rgba(56,189,248,0.5) 0%, rgba(2,132,199,0.2) 45%, transparent 70%)" }}
          />
        </div>

        <main className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mb-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--primary)]/30 bg-[var(--secondary)]/85 px-3 py-1 text-xs font-bold text-[var(--primary)]">
              <Sprout className="h-3.5 w-3.5" />
              {lang === "hi" ? "प्री-हार्वेस्ट फसल सलाहकार" : "Pre-Harvest CropAdvisor"}
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-4xl">
              {lang === "hi"
                ? "इस सीज़न कौन-सी फसल सबसे ज़्यादा मुनाफ़ा देगी?"
                : "Which Crop Should You Plant This Season?"}
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm text-[var(--muted-foreground)]">
              {lang === "hi"
                ? "खेती की लागत, मंडी दूरी और खराबी (NABCONS 2022) घटाकर अनुमानित शुद्ध मुनाफ़ा।"
                : "Ranked by Net Profit per hectare after cultivation cost, transport, and NABCONS 2022 spoilage across LOW / AVG / HIGH price scenarios."}
            </p>
          </div>

          <CropAdvisorPanel lang={lang} />
        </main>
      </div>

      <RallyWordmarkFooter
        word="agritwin"
        crop="Wheat"
        lang={lang}
        contactLines={["Pan-India Mandi Intelligence", "Team Rocket · Codeverse"]}
      />
    </div>
  );
}
