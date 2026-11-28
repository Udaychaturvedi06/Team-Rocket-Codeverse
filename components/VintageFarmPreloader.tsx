"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const LOADING_STRINGS = [
  "Tilling the harvest ledger...",
  "Packing fresh crates & matkas...",
  "Reading mandi highway winds...",
  "Opening live mandis...",
];

const SPROUT_MARKS = [18, 38, 58, 78];

export function VintageFarmPreloader() {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setProgress(100);
      const t = setTimeout(() => setVisible(false), 350);
      return () => clearTimeout(t);
    }

    let pageLoaded = document.readyState === "complete";
    const onLoad = () => {
      pageLoaded = true;
    };
    window.addEventListener("load", onLoad, { once: true });

    const start = performance.now();
    const minDuration = 1350;
    const maxDuration = 2400;
    let raf = 0;
    let doneTimer: ReturnType<typeof setTimeout> | null = null;

    const tick = (now: number) => {
      const elapsed = now - start;
      const minDone = elapsed >= minDuration;
      const forceDone = elapsed >= maxDuration;

      if ((pageLoaded && minDone) || forceDone) {
        setProgress(100);
        doneTimer = setTimeout(() => setVisible(false), 240);
        return;
      }

      // Smooth ease toward 88% while waiting for load + minDuration
      const t = Math.min(1, elapsed / minDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      const cap = pageLoaded ? 96 : 88;
      setProgress(Math.round(eased * cap));
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      if (doneTimer) clearTimeout(doneTimer);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  const stageIdx = Math.min(
    LOADING_STRINGS.length - 1,
    Math.floor((progress / 100) * LOADING_STRINGS.length)
  );
  const ploughX = (progress / 100) * 215;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="vintage-farm-preloader"
          initial={{ y: 0, opacity: 1 }}
          exit={{
            y: "-100%",
            opacity: 0.92,
            transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
          }}
          aria-busy="true"
          aria-label="Loading AgriTwin"
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#f4f7f2] px-6 text-[#142216] dark:bg-[#080e0a] dark:text-[#eef5ee]"
        >
          {/* Vintage Ledger Hairline Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-2xl border border-[#1b4328]/15 dark:border-[#34d399]/15 sm:inset-7"
          />

          <div className="relative flex w-full max-w-md flex-col items-center text-center">
            {/* Engraved Micro-Header */}
            <p className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.26em] text-[#4c6251] dark:text-[#96ad9b]">
              Harvest Ledger · Agmarknet Snapshot
            </p>

            {/* Wordmark */}
            <h1
              className="mt-2 text-4xl font-semibold tracking-tight text-[#1b4328] dark:text-[#34d399] sm:text-5xl"
              style={{ fontFamily: '"Source Serif 4", Georgia, serif' }}
            >
              AgriTwin
            </h1>

            {/* Vintage Minimalist Woodcut Scene: Hal & Khet */}
            <div className="mt-6 w-full max-w-[380px]">
              <svg
                viewBox="0 0 420 148"
                className="h-auto w-full overflow-visible"
                aria-hidden="true"
              >
                {/* Rising Dawn Sun */}
                <g transform="translate(318, 46)">
                  <circle
                    r="18"
                    className="fill-amber-400/25 dark:fill-amber-400/20"
                  />
                  <circle
                    r="11"
                    className="fill-amber-500/80 dark:fill-amber-400/85"
                  />
                  <g className="stroke-amber-600/50 dark:stroke-amber-300/50" strokeWidth="1.3" strokeLinecap="round">
                    <line x1="0" y1="-24" x2="0" y2="-19" />
                    <line x1="17" y1="-17" x2="13.5" y2="-13.5" />
                    <line x1="-17" y1="-17" x2="-13.5" y2="-13.5" />
                    <line x1="24" y1="0" x2="19" y2="0" />
                    <line x1="-24" y1="0" x2="-19" y2="0" />
                  </g>
                </g>

                {/* Distant Rolling Terraced Hills */}
                <path
                  d="M10 116 Q105 84 210 106 T410 112"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.18"
                  strokeWidth="1.5"
                />
                <path
                  d="M18 118 Q130 96 245 112 T405 116"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.12"
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                />

                {/* Left Props: Earthen Matka + Wheat Stalks + Sickle */}
                <g transform="translate(24, 92)" className="text-[#7c4a24] dark:text-[#d99b66]">
                  {/* Swaying Wheat Stalks */}
                  <path
                    d="M6 24 Q4 10 9 0 M9 4 L5 1 M9 8 L13 5 M9 13 L5 10"
                    fill="none"
                    stroke="#15803d"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    className="dark:stroke-[#4ade80]"
                  />
                  <path
                    d="M14 24 Q15 12 18 3 M18 7 L14 4 M18 11 L22 8"
                    fill="none"
                    stroke="#15803d"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    className="dark:stroke-[#4ade80]"
                  />
                  {/* Earthen Matka (Clay Pot) */}
                  <ellipse cx="32" cy="18" rx="7.5" ry="6.5" fill="currentColor" fillOpacity="0.88" />
                  <rect x="28.5" y="10" width="7" height="3" rx="1.2" fill="currentColor" />
                  <ellipse cx="32" cy="10" rx="4.5" ry="1.2" fill="currentColor" />
                  {/* Sickle (Hansiya) leaning */}
                  <path
                    d="M44 24 L47 17 Q53 11 47 8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </g>

                {/* Right Props: Bullock-Cart Wheel & Hanging Lantern (Laltain) */}
                <g transform="translate(348, 86)">
                  {/* Wooden Cart Wheel */}
                  <g className="stroke-[#7c4a24] dark:stroke-[#c98e5b]" fill="none" strokeWidth="1.5">
                    <circle cx="24" cy="20" r="11" />
                    <circle cx="24" cy="20" r="2.2" fill="currentColor" />
                    <line x1="24" y1="9" x2="24" y2="31" />
                    <line x1="13" y1="20" x2="35" y2="20" />
                    <line x1="16.2" y1="12.2" x2="31.8" y2="27.8" />
                    <line x1="31.8" y1="12.2" x2="16.2" y2="27.8" />
                  </g>
                  {/* Hanging Brass Laltain */}
                  <g transform="translate(46, 8)">
                    <path d="M0 22 L0 2 L-6 2" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4" />
                    <rect x="-8.5" y="6" width="5" height="7" rx="1.5" className="fill-amber-400/80 stroke-amber-700 dark:stroke-amber-300" strokeWidth="1" />
                    <circle cx="-6" cy="9.5" r="5" className="fill-amber-400/25" />
                  </g>
                </g>

                {/* Base Untilled Ground Line */}
                <line
                  x1="78"
                  y1="118"
                  x2="338"
                  y2="118"
                  stroke="currentColor"
                  strokeOpacity="0.22"
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                {/* Tilled Furrow Line (Draws from 0 -> 100%) */}
                <line
                  x1="78"
                  y1="118"
                  x2={78 + ploughX}
                  y2="118"
                  stroke="#15803d"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  className="dark:stroke-[#22c55e]"
                />

                {/* Sprouts popping along tilled furrow */}
                {SPROUT_MARKS.map((mark) => {
                  const sx = 78 + (mark / 100) * 215;
                  const active = progress >= mark;
                  return (
                    <g
                      key={mark}
                      transform={`translate(${sx}, 117) scale(${active ? 1 : 0})`}
                      style={{ transition: "transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
                    >
                      <path
                        d="M0 0 Q0 -7 0 -10 M0 -6 Q-4 -10 -6 -7 M0 -7 Q4 -11 6 -8"
                        fill="none"
                        stroke="#15803d"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        className="dark:stroke-[#4ade80]"
                      />
                    </g>
                  );
                })}

                {/* Moving Kisan + Wooden Plough (Hal) */}
                <g
                  transform={`translate(${78 + ploughX}, 118)`}
                  style={{ transition: "transform 0.08s linear" }}
                >
                  {/* Wooden Hal (Plough) */}
                  <path
                    d="M0 0 L8 -10 L-12 -14 M8 -10 L26 -14"
                    fill="none"
                    stroke="#7c4a24"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="dark:stroke-[#d99b66]"
                  />
                  {/* Kisan Silhouette walking behind Hal */}
                  <g transform="translate(-14, 0)">
                    {/* Legs */}
                    <path
                      d="M0 -13 L-4 0 M1 -13 L5 0"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {/* Torso + Dhoti */}
                    <path
                      d="M-3 -24 L4 -24 L5 -12 L-4 -12 Z"
                      fill="currentColor"
                    />
                    {/* Arm holding Hal handle */}
                    <path
                      d="M3 -22 L10 -15"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    {/* Head + Pagdi (Turban) */}
                    <circle cx="0.5" cy="-29" r="3.4" fill="currentColor" />
                    <path
                      d="M-3.5 -30.5 Q0.5 -34.5 4.5 -30.5 Z"
                      fill="#d97706"
                    />
                  </g>
                </g>
              </svg>
            </div>

            {/* Vintage Preloader Status String & Percentage */}
            <div className="mt-4 flex w-full max-w-[300px] items-center justify-between gap-3 border-t border-[#1b4328]/15 pt-3 text-xs dark:border-[#34d399]/15">
              <span className="truncate font-medium italic text-[#4c6251] dark:text-[#96ad9b]">
                {LOADING_STRINGS[stageIdx]}
              </span>
              <span className="font-mono-tabular shrink-0 font-bold text-[#1b4328] dark:text-[#34d399]">
                {String(progress).padStart(2, "0")}%
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
