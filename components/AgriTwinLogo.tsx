"use client";

import { motion } from "framer-motion";

const LETTERS = ["A", "g", "r", "i", "T", "w", "i", "n"];
// Tight, cohesive serif kerning for fontSize 49
const X_POSITIONS = [2, 33, 56, 75, 90, 119, 154, 169];

interface AgriTwinLogoProps {
  loading?: boolean;
}

export function AgriTwinLogo({ loading = false }: AgriTwinLogoProps) {
  return (
    <motion.a
      href="/"
      aria-label="AgriTwin Home"
      initial="rest"
      whileHover="hover"
      className="group relative inline-flex select-none items-center py-0.5"
    >
      <svg
        viewBox="0 0 202 68"
        className="h-12 w-auto overflow-visible sm:h-14"
        role="img"
        aria-label="AgriTwin"
      >
        <defs>
          {/* Woodcut diagonal engraving hatch for lower half of letters */}
          <pattern
            id="agritwin-hatch"
            width="4"
            height="4"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-38)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="4"
              stroke="var(--background)"
              strokeWidth="1.5"
              strokeOpacity="0.6"
            />
          </pattern>

          <linearGradient id="agritwin-grain" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>

          {/* 1. Morning sunlight shimmer sweep gradient */}
          <linearGradient id="agritwin-shimmer" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0" />
            <stop offset="45%" stopColor="#fde047" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#4ade80" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              from="-1.2 0"
              to="1.8 0"
              dur="4.8s"
              repeatCount="indefinite"
            />
          </linearGradient>

          <clipPath id="lower-engraving">
            <rect x="0" y="39" width="210" height="32" />
          </clipPath>
        </defs>

        {/* Engraved Serif Wordmark (tighter spacing, larger font) */}
        <g
          fontFamily='"Source Serif 4", Georgia, "Times New Roman", serif'
          fontSize="49"
          fontWeight="800"
          className="fill-[#1b4328] transition-colors dark:fill-[#34d399]"
        >
          {LETTERS.map((ch, idx) => {
            const x = X_POSITIONS[idx];
            const isI = ch === "i";
            const displayChar = isI ? "ı" : ch;

            return (
              <motion.g
                key={`${ch}-${idx}`}
                variants={{
                  rest: { y: 0 },
                  hover: {
                    y: -2.5,
                    transition: {
                      type: "spring",
                      stiffness: 420,
                      damping: 18,
                      delay: idx * 0.025,
                    },
                  },
                }}
              >
                <text x={x} y="55">
                  {displayChar}
                </text>
                {/* Morning sunlight shimmer sweep */}
                <text x={x} y="55" fill="url(#agritwin-shimmer)" aria-hidden="true">
                  {displayChar}
                </text>
                {/* Woodcut diagonal hatch overlay on lower half */}
                <text
                  x={x}
                  y="55"
                  fill="url(#agritwin-hatch)"
                  clipPath="url(#lower-engraving)"
                  aria-hidden="true"
                >
                  {displayChar}
                </text>
              </motion.g>
            );
          })}
        </g>

        {/* Furrow swoosh inside the 'A' */}
        <motion.path
          d="M 6 46 Q 19 37 32 40 Q 21 42 10 49 Z"
          className="fill-[#1b4328] dark:fill-[#34d399]"
          variants={{
            rest: { scale: 1 },
            hover: { scale: 1.05, transition: { duration: 0.25 } },
          }}
        />

        {/* 2. Wheat stalk: draws in on load + gentle breeze sway */}
        <motion.g
          style={{ transformOrigin: "105px 26px" }}
          animate={{ rotate: [-1.5, 2.2, -1.5] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          variants={{
            hover: {
              rotate: [-4, 5, 0],
              scale: 1.08,
              transition: { duration: 0.45 },
            },
          }}
          className="stroke-[#1b4328] fill-[#1b4328] dark:stroke-[#34d399] dark:fill-[#34d399]"
        >
          <motion.path
            d="M 105 32 Q 106 17 92 5"
            fill="none"
            strokeWidth="1.7"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
          <motion.path
            d="M 103 23 Q 110 18 107 12"
            fill="none"
            strokeWidth="1.3"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
          />
          {[
            [98, 10, -35],
            [95, 7, -40],
            [91, 5, -45],
            [101, 11, 15],
            [98, 8, 10],
            [94, 6, 5],
          ].map(([kx, ky, rot], i) => (
            <motion.ellipse
              key={i}
              cx={kx}
              cy={ky}
              rx="2.4"
              ry="1.15"
              transform={`rotate(${rot} ${kx} ${ky})`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.45 + i * 0.06, type: "spring", stiffness: 360 }}
            />
          ))}
        </motion.g>

        {/* 3. Drifting pollen / morning dewdrop motes */}
        {[
          { cx: 90, cy: 10, delay: 0 },
          { cx: 102, cy: 13, delay: 1.4 },
          { cx: 95, cy: 6, delay: 2.7 },
        ].map((mote, i) => (
          <motion.circle
            key={i}
            cx={mote.cx}
            cy={mote.cy}
            r="1.3"
            fill="#fbbf24"
            animate={{
              y: [0, -10, -16],
              x: [0, i % 2 === 0 ? 3 : -3, 0],
              opacity: [0, 0.85, 0],
              scale: [0.6, 1.1, 0.5],
            }}
            transition={{
              duration: 3.4,
              delay: mote.delay,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
        ))}

        {/* 4. Golden Wheat Grain #1 (pulses faster when simulator is loading) */}
        <motion.g
          style={{ transformOrigin: "82px 17px" }}
          animate={
            loading
              ? { scale: [1, 1.35, 1], opacity: [0.7, 1, 0.7] }
              : { y: [0, -1.5, 0] }
          }
          transition={
            loading
              ? { duration: 0.65, repeat: Infinity, ease: "easeInOut" }
              : { duration: 3, repeat: Infinity, ease: "easeInOut" }
          }
          variants={{
            hover: { y: -4, rotate: 12, transition: { type: "spring", stiffness: 360 } },
          }}
        >
          <ellipse
            cx="82"
            cy="17"
            rx="3.7"
            ry="2.3"
            transform="rotate(-38 82 17)"
            fill="url(#agritwin-grain)"
          />
          <line
            x1="80.2"
            y1="18.5"
            x2="83.9"
            y2="15.5"
            stroke="var(--background)"
            strokeWidth="0.75"
          />
        </motion.g>

        {/* 4. Golden Wheat Grain #2 (alternating pulse when simulator is loading) */}
        <motion.g
          style={{ transformOrigin: "161px 17px" }}
          animate={
            loading
              ? { scale: [1, 1.35, 1], opacity: [0.7, 1, 0.7] }
              : { y: [0, -1.5, 0] }
          }
          transition={
            loading
              ? { duration: 0.65, delay: 0.32, repeat: Infinity, ease: "easeInOut" }
              : { duration: 3, delay: 0.4, repeat: Infinity, ease: "easeInOut" }
          }
          variants={{
            hover: { y: -4, rotate: -12, transition: { type: "spring", stiffness: 360 } },
          }}
        >
          <ellipse
            cx="161"
            cy="17"
            rx="3.7"
            ry="2.3"
            transform="rotate(-38 161 17)"
            fill="url(#agritwin-grain)"
          />
          <line
            x1="159.2"
            y1="18.5"
            x2="162.9"
            y2="15.5"
            stroke="var(--background)"
            strokeWidth="0.75"
          />
        </motion.g>
      </svg>
    </motion.a>
  );
}
