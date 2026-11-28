"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { Lang } from "@/lib/i18n";

interface ScrollStoryProps {
  lang?: Lang;
}

const ABOUT_CONTENT = {
  en: {
    headline: "Built for what farmers actually take home.",
    subtext:
      "AgriTwin is a practical decision-support tool for Indian farmers—connecting pre-harvest crop planning with post-harvest mandi, spoilage, and freight reality.",
    cards: [
      {
        step: "01",
        tag: "The Problem",
        title: "Why Headline Prices Mislead",
        detail:
          "Farmers often pick a mandi based on quoted ₹/quintal rates alone, while transit heat, biological spoilage, and unshared truck fares silently eat away 15–30% of their actual earnings.",
      },
      {
        step: "02",
        tag: "The Engine",
        title: "True Net Realization",
        detail:
          "AgriTwin uses daily Agmarknet price snapshots, Open-Meteo transit temperatures, NABCONS post-harvest loss baselines, and OSRM road distances to rank mandis by real take-home profit—with a Madhya Pradesh sample farmer pooling simulation.",
      },
      {
        step: "03",
        tag: "End-to-End",
        title: "Before & After Harvest",
        detail:
          "From choosing the right seasonal crop in CropAdvisor to picking the winning mandi and sharing results on WhatsApp in English or Hindi, every estimate is transparent, source-backed, and built for real-world Indian conditions.",
      },
    ],
  },
  hi: {
    headline: "किसान घर कितना ले जाते हैं, इसके लिए बना।",
    subtext:
      "AgriTwin भारतीय किसानों के लिए एक व्यावहारिक निर्णय-सहायक टूल है—जो बुवाई से पहले की फसल योजना को कटाई के बाद की मंडी, खराबी और भाड़े की हकीकत से जोड़ता है।",
    cards: [
      {
        step: "01",
        tag: "समस्या",
        title: "सिर्फ मंडी भाव क्यों धोखा देते हैं",
        detail:
          "किसान अक्सर केवल ₹/क्विंटल भाव देखकर मंडी चुनते हैं, जबकि रास्ते की गर्मी, फसल की खराबी और अकेले ट्रक का किराया चुपचाप 15–30% कमाई खा जाता है।",
      },
      {
        step: "02",
        tag: "इंजन",
        title: "असली शुद्ध कमाई की गणना",
        detail:
          "AgriTwin दैनिक Agmarknet भाव स्नैपशॉट, Open-Meteo तापमान, NABCONS खराबी डेटा और OSRM सड़क दूरी को मिलाकर असली मुनाफ़े के हिसाब से मंडी रैंक करता है—और मध्य प्रदेश के नमूना किसानों के साथ साझा वाहन पूलिंग दिखाता है।",
      },
      {
        step: "03",
        tag: "शुरू से अंत तक",
        title: "बुवाई से बिक्री तक साथ",
        detail:
          "CropAdvisor से सही मौसमी फसल चुनने से लेकर सही मंडी तय करने और WhatsApp पर हिंदी या अंग्रेज़ी में परिणाम शेयर करने तक—हर अनुमान पारदर्शी और भारतीय परिस्थितियों के अनुरूप है।",
      },
    ],
  },
} as const;

export function ScrollStory({ lang = "en" }: ScrollStoryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "end 45%"],
  });

  const progressWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const content = ABOUT_CONTENT[lang];

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--background)] py-16 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-30"
        style={{
          background:
            "radial-gradient(ellipse 50% 60% at 20% 65%, rgba(34, 197, 94, 0.22), transparent 70%), radial-gradient(ellipse 45% 55% at 82% 45%, rgba(245, 158, 11, 0.18), transparent 70%)",
        }}
      />
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-4xl">
              {content.headline}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--muted-foreground)]">
            {content.subtext}
          </p>
        </div>

        {/* Scroll-linked registration progress bar */}
        <div className="mt-8 h-px w-full overflow-hidden bg-[var(--border)]">
          <motion.div
            style={{ width: progressWidth }}
            className="h-full bg-[var(--primary)]"
          />
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3 md:gap-8">
          {content.cards.map((card, idx) => (
            <motion.div
              key={card.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.45,
                delay: idx * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="glass-surface flex flex-col justify-between rounded-2xl border p-6"
            >
              <div>
                <div className="flex items-center justify-between font-mono-tabular text-xs">
                  <span className="font-bold text-[var(--primary)]">{card.step}</span>
                  <span className="text-[var(--muted-foreground)]">{card.tag}</span>
                </div>
                <h3 className="mt-3 text-lg font-bold tracking-tight text-[var(--foreground)]">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {card.detail}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
