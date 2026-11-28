"use client";

import { motion } from "framer-motion";
import type { CompareWinner } from "@/lib/types";
import { UI_TEXT, type Lang } from "@/lib/i18n";
import { Award, TrendingUp, MessageCircle } from "lucide-react";

interface WinnerCardProps {
  winner: CompareWinner;
  lang?: Lang;
  crop?: string;
  quantityKg?: number;
  bestNetEarnings?: number;
  poolingSavings?: number;
}

export function WinnerCard({
  winner,
  lang = "en",
  crop = "Tomato",
  quantityKg = 500,
  bestNetEarnings = 0,
  poolingSavings = 0,
}: WinnerCardProps) {
  const t = UI_TEXT[lang];

  const handleWhatsAppShare = () => {
    const text =
      lang === "hi"
        ? `🌾 *AgriTwin मंडी सलाह*\nफसल: ${crop} (${quantityKg} किग्रा)\nसर्वश्रेष्ठ मंडी: *${winner.mandiName}*\nअनुमानित शुद्ध कमाई: *₹${bestNetEarnings.toLocaleString("en-IN")}*\nनज़दीकी मंडी से अधिक: *+₹${winner.extraVsNearest.toLocaleString("en-IN")}*\nट्रक पूलिंग बचत: *₹${poolingSavings.toLocaleString("en-IN")}*`
        : `🌾 *AgriTwin Mandi Recommendation*\nCrop: ${crop} (${quantityKg} kg)\nBest Mandi: *${winner.mandiName}*\nNet Earnings: *₹${bestNetEarnings.toLocaleString("en-IN")}*\nExtra vs Nearest Mandi: *+₹${winner.extraVsNearest.toLocaleString("en-IN")}*\nTransport Pooling Savings: *₹${poolingSavings.toLocaleString("en-IN")}*`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <motion.div
      key={`${winner.mandiName}-${winner.extraVsNearest}`}
      initial={{ opacity: 0.7, y: 6, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="flex h-full flex-col justify-between rounded-2xl border border-[var(--primary)]/50 bg-[var(--secondary)] p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 sm:flex-nowrap">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm">
            <Award className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--muted-foreground)]">
              Recommended Mandi
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              {t.winnerTag}
            </p>
            <h3 className="truncate font-display text-xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-2xl">
              {winner.mandiName}
            </h3>
          </div>
        </div>

        <motion.div
          key={winner.extraVsNearest}
          initial={{ scale: 0.94 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 20 }}
          className="flex shrink-0 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-[var(--primary-foreground)] shadow-xs"
        >
          <TrendingUp className="h-4 w-4 shrink-0" />
          <div className="text-right">
            <p className="font-mono-tabular text-lg font-bold leading-none sm:text-xl">
              {winner.extraVsNearest > 0
                ? `+₹${winner.extraVsNearest.toLocaleString("en-IN")}`
                : "Best Local"}
            </p>
            <p className="mt-0.5 text-[11px] font-medium opacity-90">
              {winner.extraVsNearest > 0
                ? "extra vs nearest mandi"
                : "nearest mandi is #1"}
            </p>
          </div>
        </motion.div>
        <div className="flex flex-wrap items-center gap-2.5">
          <motion.div
            key={winner.extraVsNearest}
            initial={{ scale: 0.92 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 280, damping: 20 }}
            className="flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-[var(--primary-foreground)] shadow-xs"
          >
            <TrendingUp className="h-5 w-5" />
            <div className="text-right">
              <p className="text-lg font-extrabold leading-none sm:text-xl">
                {winner.extraVsNearest > 0
                  ? `+₹${winner.extraVsNearest.toLocaleString("en-IN")}`
                  : "₹0"}
              </p>
              <p className="mt-0.5 text-[11px] font-medium opacity-90">
                {winner.extraVsNearest > 0 ? t.extraVsNearest : t.nearestIsBest}
              </p>
            </div>
          </motion.div>

          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#25D366] px-4 text-xs font-bold text-white shadow-xs transition hover:bg-[#1ebe5d] sm:text-sm"
          >
            <MessageCircle className="h-4 w-4" />
            {t.shareWhatsapp}
          </button>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[var(--secondary-foreground)]">
        {lang === "hi"
          ? `${winner.mandiName} से आपको अनुमानित ₹${bestNetEarnings.toLocaleString(
              "en-IN"
            )} शुद्ध कमाई होगी — खराबी और किराए के बाद ${
              winner.extraVsNearest > 0
                ? `नज़दीकी मंडी से ₹${winner.extraVsNearest.toLocaleString("en-IN")} अधिक।`
                : "यही सबसे बेहतर विकल्प है।"
            }`
          : winner.explanation}
      </p>
    </motion.div>
  );
}
