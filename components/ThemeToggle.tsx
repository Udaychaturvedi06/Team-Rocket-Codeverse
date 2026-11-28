"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

const CSS = `
.nt-stage {
  --nt-bg: #e7efe2;
  --nt-sd: #c4d1bd;
  --nt-sl: #ffffff;
  --nt-sun: #f59e0b;
  --nt-moon: #38bdf8;
  --nt-man: #142216;
  --nt-glow: rgba(21, 128, 61, 0.2);
  --nt-depth: #cbd8c4;
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 44px;
  padding: 4px 10px 4px 5px;
  border-radius: 9999px;
  background: var(--nt-bg);
  box-shadow: 4px 4px 10px var(--nt-sd), -4px -4px 10px var(--nt-sl);
  transition: background 0.5s ease, box-shadow 0.5s ease;
}
.nt-stage.nt-dark {
  --nt-bg: #132017;
  --nt-sd: #070d09;
  --nt-sl: #1f3325;
  --nt-sun: #f59e0b;
  --nt-moon: #38bdf8;
  --nt-man: #eef5ee;
  --nt-glow: rgba(56, 189, 248, 0.22);
  --nt-depth: #09100b;
}
.nt-btn {
  position: relative;
  z-index: 2;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: none;
  outline: none;
  background: var(--nt-bg);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 3px 3px 7px var(--nt-sd), -3px -3px 7px var(--nt-sl);
  transition: background 0.5s ease, box-shadow 0.4s ease, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  -webkit-tap-highlight-color: transparent;
}
.nt-btn:hover {
  transform: scale(1.06);
}
.nt-btn.nt-pressed, .nt-btn:active {
  transform: scale(0.94);
  box-shadow: inset 2px 2px 5px var(--nt-sd), inset -2px -2px 5px var(--nt-sl);
}
.nt-btn:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}
.nt-icons {
  position: relative;
  width: 18px;
  height: 18px;
  pointer-events: none;
}
.nt-icon {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.35s ease;
}
.nt-sun {
  opacity: 1;
  transform: scale(1) rotate(0deg);
  color: var(--nt-sun);
}
.nt-moon {
  opacity: 0;
  transform: scale(0.3) rotate(-120deg);
  color: var(--nt-moon);
}
.nt-stage.nt-dark .nt-sun {
  opacity: 0;
  transform: scale(0.3) rotate(120deg);
}
.nt-stage.nt-dark .nt-moon {
  opacity: 1;
  transform: scale(1) rotate(0deg);
}
.nt-canvas-wrap {
  position: relative;
  width: 108px;
  height: 36px;
}
@media (max-width: 639px) {
  .nt-stage {
    padding: 3px;
    height: 36px;
    gap: 0;
  }
  .nt-btn {
    width: 30px;
    height: 30px;
  }
  .nt-canvas-wrap {
    display: none;
  }
}
.nt-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
`;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [pressed, setPressed] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<{
    isAnimating: boolean;
    isDark: boolean;
    trigger: (nextDark: boolean) => void;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = theme === "dark";

  useEffect(() => {
    if (!mounted) return;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 108;
    const H = 36;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const groundY = 29;
    const hole = { x: 84, rx: 14, ry: 4.5 };
    const startX = 6;
    const jumpStartX = hole.x - 16;

    let state: "HIDDEN" | "EMERGE_WALK" | "JUMP_IN" | "JUMP_OUT" | "RETURN_WALK" = "HIDDEN";
    let animProgress = 0;
    let walkDist = 0;
    let x = startX;
    let y = groundY;
    let legL = 0;
    let legR = 0;
    let armL = 0;
    let armR = 0;
    let scale = 0;
    let tNow = 0;
    let raf = 0;

    const getColors = () => {
      const s = getComputedStyle(stage);
      const darkNow = stage.classList.contains("nt-dark");
      return {
        darkNow,
        man: s.getPropertyValue("--nt-man").trim() || "#142216",
        sd: s.getPropertyValue("--nt-sd").trim() || "#c4d1bd",
        sl: s.getPropertyValue("--nt-sl").trim() || "#ffffff",
        glow: darkNow ? "rgba(56, 189, 248, 0.2)" : "rgba(245, 158, 11, 0.22)",
        soil: darkNow ? "#1c1008" : "#5c3419",
      };
    };

    const drawHole = () => {
      const c = getColors();
      ctx.clearRect(0, 0, W, H);
      ctx.save();

      // Dawn glow (light) or night fireflies (dark)
      if (!c.darkNow) {
        const grad = ctx.createRadialGradient(hole.x, groundY - 4, 2, hole.x, groundY - 4, 28);
        grad.addColorStop(0, "rgba(251, 191, 36, 0.28)");
        grad.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hole.x, groundY - 4, 28, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const flies = [
          [hole.x - 16, groundY - 16, 0],
          [hole.x + 12, groundY - 21, 2.1],
          [hole.x + 2, groundY - 11, 4.2],
        ];
        for (const [fx, fy, ph] of flies) {
          const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(tNow * 3.2 + ph));
          ctx.fillStyle = `rgba(253, 224, 71, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(
            fx + Math.sin(tNow * 1.4 + ph) * 2.5,
            fy + Math.cos(tNow * 1.8 + ph) * 2,
            1.4,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      // Outer burrow glow
      ctx.beginPath();
      ctx.ellipse(hole.x, groundY + 1, hole.rx + 2.5, hole.ry + 1.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = c.glow;
      ctx.fill();

      // Rich soil burrow cavity
      ctx.beginPath();
      ctx.ellipse(hole.x, groundY + 1.5, hole.rx, hole.ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = c.soil;
      ctx.fill();

      // Rim shadows
      ctx.beginPath();
      ctx.ellipse(hole.x, groundY + 1.5, hole.rx, hole.ry, 0, 0, Math.PI);
      ctx.strokeStyle = c.sd;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(hole.x, groundY + 1.5, hole.rx, hole.ry, 0, Math.PI, Math.PI * 2);
      ctx.strokeStyle = c.sl;
      ctx.lineWidth = 1;
      ctx.stroke();

      // 2-leaf green sprout beside the burrow in Light Mode
      if (!c.darkNow) {
        const sx = hole.x + hole.rx + 2;
        const sy = groundY + 1;
        ctx.strokeStyle = "#15803d";
        ctx.lineWidth = 1.3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + 0.5, sy - 5, sx + 1, sy - 7);
        ctx.stroke();

        ctx.fillStyle = "#22c55e";
        ctx.beginPath();
        ctx.ellipse(sx - 1.5, sy - 6.5, 2.6, 1.3, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(sx + 3.2, sy - 6.8, 2.6, 1.3, 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawStickman = () => {
      if (scale <= 0) return;
      const c = getColors();
      ctx.save();
      ctx.strokeStyle = c.man;
      ctx.fillStyle = c.man;
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Head
      ctx.beginPath();
      ctx.arc(0, -14, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Wide-brimmed straw farmer hat
      ctx.fillStyle = "#eab308";
      ctx.beginPath();
      ctx.ellipse(0, -16.4, 5.6, 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -16.6, 2.7, Math.PI, 0);
      ctx.fill();

      // Torso
      ctx.strokeStyle = c.man;
      ctx.beginPath();
      ctx.moveTo(0, -11.2);
      ctx.lineTo(0, -5);
      ctx.stroke();

      // Arms
      const handRx = Math.sin(armR) * 5.5;
      const handRy = -10 + Math.cos(armR) * 5.5;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(Math.sin(armL) * 5.5, -10 + Math.cos(armL) * 5.5);
      ctx.moveTo(0, -10);
      ctx.lineTo(handRx, handRy);
      ctx.stroke();

      // Tiny ripe tomato carried in hand
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(handRx + 1.2, handRy - 0.5, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#16a34a";
      ctx.beginPath();
      ctx.arc(handRx + 1.2, handRy - 2.3, 0.8, 0, Math.PI * 2);
      ctx.fill();

      // Legs
      ctx.strokeStyle = c.man;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(Math.sin(legL) * 6.5, -5 + Math.cos(legL) * 6.5);
      ctx.moveTo(0, -5);
      ctx.lineTo(Math.sin(legR) * 6.5, -5 + Math.cos(legR) * 6.5);
      ctx.stroke();

      ctx.restore();
    };

    const updatePhysics = () => {
      if (state === "HIDDEN") return;
      const walkSpeed = 0.9;
      const limbFreq = 0.09;

      if (state === "EMERGE_WALK") {
        x += walkSpeed;
        y = groundY;
        if (scale < 1) scale = Math.min(1, scale + 0.1);
        walkDist += limbFreq;
        legL = Math.sin(walkDist * 3.5) * 0.6;
        legR = -Math.sin(walkDist * 3.5) * 0.6;
        armL = -Math.sin(walkDist * 3.5) * 0.6;
        armR = Math.sin(walkDist * 3.5) * 0.6;
        if (x >= jumpStartX) {
          state = "JUMP_IN";
          animProgress = 0;
        }
      } else if (state === "JUMP_IN") {
        animProgress += 0.045;
        const t = animProgress;
        x = jumpStartX + t * (hole.x - jumpStartX);
        y = groundY - Math.sin(t * Math.PI) * 16 + t * t * 7;
        legL = -0.7 * Math.sin(t * Math.PI);
        legR = 0.8 * Math.sin(t * Math.PI);
        armL = -1.5 * Math.sin(t * Math.PI);
        armR = 1.5 * Math.sin(t * Math.PI);
        if (t > 0.6) scale = Math.max(0, 1 - (t - 0.6) * 2.5);
        if (t >= 1 || scale <= 0) {
          setTheme("dark");
          state = "HIDDEN";
          if (animRef.current) animRef.current.isAnimating = false;
        }
      } else if (state === "JUMP_OUT") {
        animProgress += 0.042;
        const t = animProgress;
        scale = Math.min(1, t * 2.5);
        x = hole.x - t * 22;
        y = groundY - Math.sin(t * Math.PI) * 22;
        legL = -0.8 * Math.sin(t * Math.PI);
        legR = 0.5 * Math.sin(t * Math.PI);
        armL = -1.8 * Math.sin(t * Math.PI);
        armR = 1.8 * Math.sin(t * Math.PI);
        if (t >= 1) {
          state = "RETURN_WALK";
          walkDist = 0;
          y = groundY;
        }
      } else if (state === "RETURN_WALK") {
        x -= walkSpeed;
        y = groundY;
        walkDist += limbFreq;
        legL = Math.sin(walkDist * 3.5) * 0.6;
        legR = -Math.sin(walkDist * 3.5) * 0.6;
        armL = -Math.sin(walkDist * 3.5) * 0.6;
        armR = Math.sin(walkDist * 3.5) * 0.6;
        if (x <= startX) {
          scale = Math.max(0, scale - 0.1);
          if (x <= startX - 3 || scale <= 0) {
            setTheme("light");
            state = "HIDDEN";
            scale = 0;
            if (animRef.current) animRef.current.isAnimating = false;
          }
        }
      }
    };

    const drawFrame = () => {
      drawHole();
      drawStickman();
    };
    drawFrame();

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      const darkNow = stage.classList.contains("nt-dark");
      if (state === "HIDDEN" && !darkNow) return;
      tNow += 0.016;
      updatePhysics();
      drawFrame();
    };
    raf = requestAnimationFrame(loop);

    animRef.current = {
      isAnimating: false,
      isDark,
      trigger: (nextDark: boolean) => {
        if (!animRef.current || animRef.current.isAnimating) return;
        animRef.current.isAnimating = true;
        if (nextDark) {
          x = startX;
          y = groundY;
          scale = 0;
          walkDist = 0;
          state = "EMERGE_WALK";
        } else {
          x = hole.x;
          y = groundY + 4;
          scale = 0;
          animProgress = 0;
          state = "JUMP_OUT";
        }
      },
    };

    return () => cancelAnimationFrame(raf);
  }, [mounted, setTheme]);

  useEffect(() => {
    if (animRef.current) animRef.current.isDark = isDark;
  }, [isDark]);

  if (!mounted) {
    return (
      <div className="h-11 w-[162px] rounded-full border border-[var(--border)] bg-[var(--card)]" />
    );
  }

  const handleClick = () => {
    if (animRef.current?.isAnimating) return;
    setPressed(true);
    setTimeout(() => setPressed(false), 180);
    animRef.current?.trigger(!isDark);
  };

  return (
    <div ref={stageRef} className={`nt-stage ${isDark ? "nt-dark" : ""}`}>
      <style>{CSS}</style>
      <button
        type="button"
        onClick={handleClick}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className={`nt-btn ${pressed ? "nt-pressed" : ""}`}
      >
        <div className="nt-icons">
          <div className="nt-icon nt-sun">
            <svg viewBox="0 0 24 24" className="h-full w-full fill-current">
              <circle cx="12" cy="12" r="5" />
              <path
                d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="nt-icon nt-moon">
            <svg viewBox="0 0 24 24" className="h-full w-full fill-current">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </div>
        </div>
      </button>

      <div className="nt-canvas-wrap" aria-hidden="true">
        <canvas ref={canvasRef} className="nt-canvas" />
      </div>
    </div>
  );
}
