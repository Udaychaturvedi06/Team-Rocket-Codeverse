"use client";

import { motion } from "framer-motion";
import type { CompareWinner } from "@/lib/types";
import { CROP_LABELS, UI_TEXT, type Lang } from "@/lib/i18n";
import { StepsWidget } from "@/components/ui/glow-widgets";
import { Award, MessageCircle } from "lucide-react";

interface WinnerCardProps {
  winner: CompareWinner;
  earningsCurve?: number[];
  mandiLabels?: string[];
  lang?: Lang;
  crop?: string;
  quantityKg?: number;
  bestNetEarnings?: number;
  poolingSavings?: number;
}

export function WinnerCard({
  winner,
  earningsCurve,
  mandiLabels,
  lang = "en",
  crop = "Tomato",
  quantityKg = 500,
  bestNetEarnings = 0,
  poolingSavings = 0,
}: WinnerCardProps) {
  const t = UI_TEXT[lang];
  const cropName = CROP_LABELS[crop]?.[lang] ?? crop;

  const handleShareWhatsapp = () => {
    const netText = `₹${bestNetEarnings.toLocaleString("en-IN")}`;
    const poolText = `₹${poolingSavings.toLocaleString("en-IN")}`;
    const message =
      lang === "hi"
        ? `🌾 *AgriTwin मंडी सलाह*\nफसल: ${cropName} (${quantityKg} किग्रा)\nसर्वश्रेष्ठ मंडी: *${winner.mandiName}*\nअनुमानित शुद्ध कमाई: *${netText}*\nट्रक पूलिंग बचत: *${poolText}*\n\nAgriTwin से जांचें!`
        : `🌾 *AgriTwin Mandi Recommendation*\nCrop: ${cropName} (${quantityKg} kg)\nBest Mandi: *${winner.mandiName}*\nEstimated Net Earnings: *${netText}*\nTransport Pool Savings: *${poolText}*\n\nPowered by AgriTwin`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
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
      className="glass-surface flex h-full flex-col justify-between gap-4 rounded-2xl border border-[var(--primary)]/45 bg-[var(--secondary)]/70 p-5 sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm">
              <Award className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                {t.winnerTag}
              </p>
              <h3 className="truncate font-display text-xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-2xl">
                {winner.mandiName}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={handleShareWhatsapp}
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-600/12 px-3 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600/20 dark:text-emerald-300"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{t.shareWhatsapp}</span>
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[var(--secondary-foreground)]">
          {lang === "hi"
            ? `${winner.mandiName} से ${cropName} बेचने पर अनुमानित शुद्ध कमाई ₹${bestNetEarnings.toLocaleString("en-IN")} है। ${
                winner.extraVsNearest > 0
                  ? `नज़दीकी मंडी से ₹${winner.extraVsNearest.toLocaleString("en-IN")} अधिक।`
                  : "यही सबसे बेहतर विकल्प है।"
              }`
            : winner.explanation}
        </p>
      </div>

      {/* Compact Kisan Price Widget */}
      <div
        className="gw-root w-[138px] shrink-0 self-center sm:w-[152px] sm:self-auto"
        data-active="true"
        style={{ containerType: "inline-size" }}
      >
        <StepsWidget
          seen
          index={0}
          prefix={winner.extraVsNearest > 0 ? "+₹" : "₹"}
          total={winner.extraVsNearest > 0 ? winner.extraVsNearest : 0}
          label={winner.extraVsNearest > 0 ? t.vsNearestShort : t.bestLocalShort}
          data={earningsCurve ?? [5919, 6020, 9573, 9802]}
          labels={mandiLabels ?? ["Indore", "Dewas", "Bhopal", "Sehore"]}
        />
      </div>
    </motion.div>
  );
}
