"use client";

import * as React from "react";
import { Fire, MapPin, SunHorizon } from "@phosphor-icons/react";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const STYLES = `
.gw-shell {
  transform: perspective(900px) rotateX(var(--gw-rx, 0deg)) rotateY(var(--gw-ry, 0deg)) scale(var(--gw-s, 1));
  transition: transform .55s cubic-bezier(.2, .8, .2, 1);
  will-change: transform;
}
.gw-shell:hover { --gw-s: 1.012; }
.gw-shell:active { --gw-s: .985; }
.gw-sheen {
  background: radial-gradient(60% 70% at var(--gw-mx, 50%) var(--gw-my, 0%), rgba(255, 255, 255, .13), transparent 62%);
  opacity: var(--gw-hl, 0);
  transition: opacity .45s ease;
}
@keyframes gw-breathe { 0%, 100% { opacity: .78 } 50% { opacity: 1 } }
@keyframes gw-fly {
  0% { left: 5%; opacity: 0 }
  7% { opacity: 1 }
  86% { left: 95%; opacity: 1 }
  94%, 100% { left: 95%; opacity: 0 }
}
@keyframes gw-trail {
  0% { clip-path: inset(0 95% 0 0); opacity: 0 }
  7% { opacity: 1 }
  86% { clip-path: inset(0 5% 0 0); opacity: 1 }
  94%, 100% { clip-path: inset(0 5% 0 0); opacity: 0 }
}
@keyframes gw-bob { 0%, 100% { transform: translateY(-1.2px) } 50% { transform: translateY(1.2px) } }
.gw-root [data-gw-anim] { animation-play-state: paused; }
.gw-root[data-active="true"] [data-gw-anim] { animation-play-state: running; }
@media (prefers-reduced-motion: reduce) {
  .gw-shell { transition: none; transform: none; }
  .gw-root [data-gw-anim] { animation: none !important; }
  .gw-root [data-gw-enter] { transition: none !important; }
}
`;

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

function useSmooth(target: number, speed = 8) {
  const [value, setValue] = React.useState(target);
  const current = React.useRef(target);
  React.useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const diff = target - current.current;
      if (Math.abs(diff) < 0.0004) {
        current.current = target;
        setValue(target);
        return;
      }
      current.current += diff * (1 - Math.exp(-dt * speed));
      setValue(current.current);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, speed]);
  return value;
}

interface WidgetState {
  seen: boolean;
  active: boolean;
}

interface ShellProps extends React.HTMLAttributes<HTMLDivElement> {
  index: number;
  seen: boolean;
  wide?: boolean;
}

function Shell({ index, seen, wide, className, style, children, onPointerMove, onPointerLeave, ...props }: ShellProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--gw-rx", `${(0.5 - y) * (wide ? 4 : 6)}deg`);
    el.style.setProperty("--gw-ry", `${(x - 0.5) * (wide ? 4 : 6)}deg`);
    el.style.setProperty("--gw-mx", `${x * 100}%`);
    el.style.setProperty("--gw-my", `${y * 100}%`);
    el.style.setProperty("--gw-hl", "1");
  };
  const onLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--gw-rx", "0deg");
    el.style.setProperty("--gw-ry", "0deg");
    el.style.setProperty("--gw-hl", "0");
  };
  return (
    <div
      data-gw-enter
      className={cn(wide ? "col-span-2 aspect-[2.08/1]" : "aspect-square")}
      style={{
        opacity: seen ? 1 : 0,
        transform: seen ? "none" : "translateY(5cqw) scale(.94)",
        filter: seen ? "none" : "blur(8px)",
        transition: `opacity .7s ease ${index * 0.09}s, transform .9s cubic-bezier(.2,.9,.25,1) ${index * 0.09}s, filter .7s ease ${index * 0.09}s`,
      }}
    >
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className={cn(
          "gw-shell relative h-full w-full select-none overflow-hidden text-white",
          "shadow-[0_18px_40px_-18px_rgba(0,0,0,.55),0_2px_6px_rgba(0,0,0,.18)]",
          className
        )}
        style={{ borderRadius: "10.5cqw", ...style }}
        {...props}
      >
        {children}
        <span aria-hidden className="gw-sheen pointer-events-none absolute inset-0" />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ borderRadius: "inherit", boxShadow: "inset 0 1px 0 rgba(255,255,255,.14), inset 0 0 0 1px rgba(255,255,255,.05)" }}
        />
      </div>
    </div>
  );
}

const LABEL: React.CSSProperties = {
  fontSize: "3.25cqw",
  fontWeight: 600,
  letterSpacing: "0.02em",
  textTransform: "uppercase",
};

/* ------------------------------------ 1 · golden hour ------------------------------------ */

export interface GoldenHourProps {
  start?: string;
  end?: string;
  progress?: number;
  title?: string;
}

const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

const ARC = { p0: [18, 66], p1: [200, -4], p2: [382, 70] } as const;

function arcPoint(t: number) {
  const a = [lerp(ARC.p0[0], ARC.p1[0], t), lerp(ARC.p0[1], ARC.p1[1], t)];
  const b = [lerp(ARC.p1[0], ARC.p2[0], t), lerp(ARC.p1[1], ARC.p2[1], t)];
  return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), cx: b[0], cy: b[1] };
}

export function GoldenHourWidget({
  start = "06:00",
  end = "09:30",
  progress = 0.56,
  title = "Cool window",
  seen,
  index = 0,
}: GoldenHourProps & Partial<WidgetState> & { index?: number }) {
  const id = React.useId();
  const [scrub, setScrub] = React.useState<number | null>(null);
  const p = useSmooth(scrub ?? (seen ? clamp(progress, 0, 1) : 0), scrub === null ? 3.2 : 16);
  const total = Math.max(toMinutes(end) - toMinutes(start), 1);
  const left = Math.round((1 - p) * total);
  const dot = arcPoint(p);
  const words = title.split(" ");

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 400;
    setScrub(clamp((x - ARC.p0[0]) / (ARC.p2[0] - ARC.p0[0]), 0, 1));
  };

  return (
    <Shell
      index={index}
      seen={!!seen}
      wide
      style={{
        background: `radial-gradient(70% 115% at ${(dot.x / 400) * 100}% 58%, rgba(196,160,0,.62), rgba(96,82,0,.72) 42%, rgba(52,45,2,.96) 78%), #2b2603`,
      }}
    >
      <div className="absolute inset-0 flex flex-col justify-between" style={{ padding: "7.2cqw 7.6cqw 6.6cqw" }}>
        <div className="flex items-start justify-between">
          <div className="tabular-nums" style={{ fontSize: "6.7cqw", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1 }}>
            {start}–{end}
          </div>
          <div
            className="text-right"
            style={{ ...LABEL, fontSize: "5.6cqw", fontWeight: 700, lineHeight: 1.08, letterSpacing: 0, color: "#9a8312" }}
          >
            {words.slice(0, Math.ceil(words.length / 2)).join(" ")}
            <br />
            {words.slice(Math.ceil(words.length / 2)).join(" ")}
          </div>
        </div>
        <div className="flex items-end justify-between">
          <div className="tabular-nums" style={{ ...LABEL, fontSize: "4.5cqw", fontWeight: 700, color: "#ffd60a" }}>
            {p >= 0.995 ? "Peak heat" : `Safe for ${left} min${left === 1 ? "" : "s"}`}
          </div>
          <SunHorizon weight="fill" style={{ fontSize: "7.6cqw", color: "#9a8312" }} aria-hidden />
        </div>
      </div>

      <div
        className="absolute inset-x-0 cursor-ew-resize"
        style={{ top: "13.4cqw", height: "23cqw", touchAction: "pan-y" }}
        onPointerMove={onMove}
        onPointerLeave={() => setScrub(null)}
        onPointerUp={(e) => e.pointerType === "touch" && setScrub(null)}
        onPointerCancel={() => setScrub(null)}
        role="img"
        aria-label={`${title}: ${start} to ${end}, ${left} minutes left`}
      >
        <svg viewBox="0 0 400 92" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id={`${id}-glow`}>
              <stop offset="0" stopColor="#ffe600" stopOpacity=".7" />
              <stop offset=".45" stopColor="#ffd000" stopOpacity=".22" />
              <stop offset="1" stopColor="#ffd000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${id}-sun`} gradientUnits="userSpaceOnUse" x1={dot.x} y1="0" x2={ARC.p2[0]} y2="0">
              <stop offset="0" stopColor="#fff27a" />
              <stop offset=".35" stopColor="#ffe100" />
              <stop offset="1" stopColor="#ffb400" />
            </linearGradient>
          </defs>
          <circle
            data-gw-anim
            cx={dot.x}
            cy={dot.y}
            r="120"
            fill={`url(#${id}-glow)`}
            style={{ animation: "gw-breathe 3.6s ease-in-out infinite" }}
          />
          <path
            d={`M${ARC.p0[0]} ${ARC.p0[1]} Q${ARC.p1[0]} ${ARC.p1[1]} ${ARC.p2[0]} ${ARC.p2[1]}`}
            fill="none"
            stroke="#fff"
            strokeOpacity=".16"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {p < 0.995 && (
            <path
              d={`M${dot.x} ${dot.y} Q${dot.cx} ${dot.cy} ${ARC.p2[0]} ${ARC.p2[1]}`}
              fill="none"
              stroke={`url(#${id}-sun)`}
              strokeWidth="12"
              strokeLinecap="round"
              style={{ filter: "drop-shadow(0 0 10px rgba(255,214,10,.55))" }}
            />
          )}
          <circle cx={dot.x} cy={dot.y} r="8.5" fill="#fff" style={{ filter: "drop-shadow(0 1px 4px rgba(0,0,0,.35))" }} />
        </svg>
      </div>
    </Shell>
  );
}

/* --------------------------------------- 2 · steps --------------------------------------- */

export interface StepsProps {
  data?: number[];
  labels?: string[];
  total?: number;
  startHour?: number;
  label?: string;
  prefix?: string;
}

function smoothPath(points: Array<[number, number]>) {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(2)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(2)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(2)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
}

const DEFAULT_STEPS = [300, 520, 900, 1010, 820, 480, 420, 980, 1720, 1900, 1760, 1254];

export function StepsWidget({
  data = DEFAULT_STEPS,
  labels,
  total,
  startHour = 6,
  label = "Net ₹",
  prefix = "₹",
  seen,
  index = 1,
}: StepsProps & Partial<WidgetState> & { index?: number }) {
  const id = React.useId();
  const sum = total ?? data.reduce((a, b) => a + b, 0);
  const counted = useSmooth(seen ? sum : 0, 2.6);
  const lineRef = React.useRef<SVGPathElement>(null);
  const samples = React.useRef<Array<[number, number]>>([]);
  const [track, setTrack] = React.useState<{ x: number; y: number; i: number } | null>(null);

  const d = React.useMemo(() => {
    const max = Math.max(...data, 1);
    return smoothPath(data.map((v, i) => [(i / (data.length - 1)) * 200, 90 - (v / max) * 60]));
  }, [data]);

  React.useEffect(() => {
    const path = lineRef.current;
    if (!path) return;
    const len = path.getTotalLength();
    samples.current = Array.from({ length: 161 }, (_, i) => {
      const pt = path.getPointAtLength((i / 160) * len);
      return [pt.x, pt.y] as [number, number];
    });
  }, [d]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = clamp(((e.clientX - r.left) / r.width) * 200, 0, 200);
    let best = samples.current[0];
    if (!best) return;
    for (const s of samples.current) if (Math.abs(s[0] - x) < Math.abs(best[0] - x)) best = s;
    setTrack({ x: best[0], y: best[1], i: Math.round((x / 200) * (data.length - 1)) });
  };

  return (
    <Shell
      index={index}
      seen={!!seen}
      style={{ background: "linear-gradient(180deg, #1f2a0a 0%, #151c07 46%, #0b0c09 100%)" }}
    >
      <div className="absolute inset-x-0 top-0 flex items-start justify-between" style={{ padding: "10cqw 11cqw 0" }}>
        <div>
          <div className="tabular-nums" style={{ fontSize: "14cqw", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1 }}>
            {prefix}{Math.round(counted).toLocaleString("en-IN")}
          </div>
          <div style={{ fontSize: "6.8cqw", fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase", marginTop: "3cqw", color: "rgba(255,255,255,.62)" }}>{label}</div>
        </div>
        <svg
          viewBox="0 0 24 24"
          style={{ width: "16cqw", height: "16cqw" }}
          aria-hidden
        >
          {/* Straw farmer hat */}
          <ellipse cx="12" cy="4.2" rx="5.5" ry="1.3" fill="#eab308" />
          <path d="M9.2 4.2a2.8 2.8 0 0 1 5.6 0Z" fill="#eab308" />
          {/* Head */}
          <circle cx="12" cy="7.2" r="2.1" fill="#b9f53b" />
          {/* Torso & walking limbs */}
          <path
            d="M12 9.4v5.8M12 11l-3.4 2.8M12 11l3.6 2.2M12 15.2l-3 5.2M12 15.2l3.2 5.2"
            stroke="#b9f53b"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Tomato in hand */}
          <circle cx="16.4" cy="12.6" r="2.1" fill="#ef4444" />
          <circle cx="16.4" cy="10.7" r="0.8" fill="#22c55e" />
        </svg>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 cursor-crosshair"
        style={{ height: "62%", touchAction: "pan-y" }}
        onPointerMove={onMove}
        onPointerLeave={() => setTrack(null)}
        onPointerUp={(e) => e.pointerType === "touch" && setTrack(null)}
        onPointerCancel={() => setTrack(null)}
      >
        <svg viewBox="0 0 200 124" className="h-full w-full overflow-visible" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#b9f53b" stopOpacity=".34" />
              <stop offset=".75" stopColor="#b9f53b" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
              <stop offset=".45" stopColor="#0b0c09" stopOpacity="0" />
              <stop offset="1" stopColor="#0b0c09" stopOpacity=".95" />
            </linearGradient>
          </defs>
          <path d="M0 62C22 38 44 34 66 52S108 78 132 50s52-14 68 6V124H0Z" fill="#000" fillOpacity=".34" />
          <path
            d={`${d} L200 124 L0 124 Z`}
            fill={`url(#${id}-area)`}
            style={{ opacity: seen ? 1 : 0, transition: "opacity 1.2s ease .9s" }}
          />
          <rect x="0" y="0" width="200" height="124" fill={`url(#${id}-fade)`} />
          <path
            ref={lineRef}
            d={d}
            fill="none"
            stroke="#b9f53b"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1"
            style={{
              strokeDashoffset: seen ? 0 : 1,
              transition: "stroke-dashoffset 1.9s cubic-bezier(.3,.7,.2,1) .35s",
              filter: "drop-shadow(0 0 7px rgba(185,245,59,.55))",
            }}
          />
          {track && (
            <line x1={track.x} y1="0" x2={track.x} y2="124" stroke="#fff" strokeOpacity=".18" vectorEffect="non-scaling-stroke" />
          )}
        </svg>
        {track && (
          <>
            <span
              className="pointer-events-none absolute rounded-full bg-white"
              style={{
                left: `${(track.x / 200) * 100}%`,
                top: `${(track.y / 124) * 100}%`,
                width: "6.5cqw",
                height: "6.5cqw",
                transform: "translate(-50%, -50%)",
                boxShadow: "0 0 0 1.8cqw rgba(185,245,59,.35), 0 0 12px rgba(185,245,59,.7)",
              }}
            />
            <span
              className="pointer-events-none absolute whitespace-nowrap rounded-full tabular-nums"
              style={{
                left: `${clamp((track.x / 200) * 100, 30, 70)}%`,
                top: "-12%",
                transform: "translateX(-50%)",
                padding: "2.2cqw 4.5cqw",
                fontSize: "6.2cqw",
                fontWeight: 600,
                background: "rgba(10,18,12,.82)",
                border: "1px solid rgba(185,245,59,.35)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
              }}
            >
              {labels?.[track.i]
                ? `${labels[track.i]} · ₹${data[track.i].toLocaleString("en-IN")}`
                : `₹${data[track.i].toLocaleString("en-IN")} · ${String((startHour + track.i) % 24).padStart(2, "0")}:00`}
            </span>
          </>
        )}
      </div>
    </Shell>
  );
}

/* -------------------------------------- 3 · humidity -------------------------------------- */

export interface HumidityProps {
  values?: number[];
  position?: number;
  label?: string;
}

const surface = (x: number, t: number, layer: number) =>
  (layer === 0 ? 99 : 90) +
  (layer === 0 ? 8.5 : 10.5) * Math.sin(x * 0.021 + t * 0.85 + layer * 1.7) +
  3.2 * Math.sin(x * 0.052 - t * 1.35 + layer);

function wavePath(t: number, layer: number) {
  let d = `M0 ${surface(0, t, layer).toFixed(2)}`;
  for (let x = 4; x <= 200; x += 4) d += ` L${x} ${surface(x, t, layer).toFixed(2)}`;
  return `${d} L200 200 L0 200 Z`;
}

const DEFAULT_HUMIDITY = [58, 63, 69, 75, 80, 84, 79];

export function HumidityWidget({
  values = DEFAULT_HUMIDITY,
  position = 0.66,
  label = "Humidity",
  seen,
  active,
  index = 2,
}: HumidityProps & Partial<WidgetState> & { index?: number }) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const front = React.useRef<SVGPathElement>(null);
  const back = React.useRef<SVGPathElement>(null);
  const line = React.useRef<SVGLineElement>(null);
  const knob = React.useRef<SVGGElement>(null);
  const target = React.useRef(position);
  const x = React.useRef(position);
  const valueAt = React.useCallback(
    (pos: number) => {
      const f = clamp(pos, 0, 1) * (values.length - 1);
      const i = Math.min(Math.floor(f), values.length - 2);
      return lerp(values[i], values[i + 1], f - i);
    },
    [values]
  );
  const [pct, setPct] = React.useState(() => Math.round(valueAt(position)));
  const shown = React.useRef(pct);

  React.useEffect(() => {
    target.current = position;
  }, [position]);

  React.useEffect(() => {
    if (!active) return;
    let raf = 0;
    const draw = (now: number) => {
      const t = reduced ? 0 : now / 1000;
      x.current += (target.current - x.current) * 0.14;
      const X = x.current * 200;
      front.current?.setAttribute("d", wavePath(t, 0));
      back.current?.setAttribute("d", wavePath(t, 1));
      line.current?.setAttribute("x1", String(X));
      line.current?.setAttribute("x2", String(X));
      knob.current?.setAttribute("transform", `translate(${X} ${surface(X, t, 0)})`);
      const next = Math.round(valueAt(x.current));
      if (next !== shown.current) {
        shown.current = next;
        setPct(next);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, valueAt]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    target.current = clamp((e.clientX - r.left) / r.width, 0.1, 0.9);
  };
  const rest = () => {
    target.current = position;
  };

  const q10Mult = (1 + (pct - 55) * 0.025).toFixed(2);
  const feel = pct < 62 ? "Safe cool transit" : pct < 76 ? "Moderate heat load" : "High spoilage risk";

  return (
    <Shell
      index={index}
      seen={!!seen}
      className="cursor-ew-resize"
      style={{ background: "linear-gradient(180deg, #161108 0%, #3d2107 42%, #85380a 100%)", touchAction: "pan-y" }}
      onPointerMove={onMove}
      onPointerLeave={rest}
      onPointerUp={(e) => e.pointerType === "touch" && rest()}
      onPointerCancel={rest}
    >
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id={`${id}-front`} x1="0" y1="0" x2="0" y2="1">
            <stop offset=".4" stopColor="#d97706" />
            <stop offset="1" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
        <path ref={back} d={wavePath(0, 1)} fill="#fbbf24" fillOpacity=".34" />
        <path ref={front} d={wavePath(0, 0)} fill={`url(#${id}-front)`} />
        <line
          ref={line}
          x1={position * 200}
          x2={position * 200}
          y1="0"
          y2="200"
          stroke="#fde68a"
          strokeOpacity=".85"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <g ref={knob} transform={`translate(${position * 200} ${surface(position * 200, 0, 0)})`}>
          <circle r="9.5" fill="#f59e0b" style={{ filter: "drop-shadow(0 2px 5px rgba(80,25,0,.45))" }} />
          <circle r="5.6" fill="#fff" />
        </g>
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" style={{ padding: "10cqw 11cqw 10cqw" }}>
        <div className="flex items-start justify-between">
          <div>
            <div style={{ fontSize: "6.8cqw", fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase", color: "rgba(254,243,199,.85)" }}>{label}</div>
            <div className="tabular-nums" style={{ marginTop: "2cqw", fontSize: "14.5cqw", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.05 }}>
              {pct}%
            </div>
          </div>
          <Fire weight="fill" style={{ fontSize: "15cqw", color: "#fbbf24" }} aria-hidden />
        </div>
        <div style={{ fontSize: "6.8cqw", fontWeight: 500, lineHeight: 1.28 }}>
          Q10 factor {q10Mult}×
          <br />
          <span style={{ color: "rgba(255,255,255,.82)" }}>{feel}</span>
        </div>
      </div>
    </Shell>
  );
}

/* --------------------------------------- 4 · dispatch route --------------------------------------- */

export interface FlightProps {
  from?: { code: string; city: string };
  to?: { code: string; city: string };
  departure?: string;
  arrival?: string;
  duration?: string;
  day?: string;
  gate?: string;
}

function Dots({ color }: { color: string }) {
  return (
    <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden>
      <line
        x1="0"
        y1="50%"
        x2="100%"
        y2="50%"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeDasharray="0.1 8"
      />
    </svg>
  );
}

export function FlightWidget({
  from = { code: "BHO", city: "Bhopal" },
  to = { code: "SEH", city: "Sehore" },
  departure = "6:00 AM",
  arrival = "6:37 AM",
  duration = "36.4 KM",
  day = "Today",
  gate = "BAY 4",
  seen,
  index = 3,
}: FlightProps & Partial<WidgetState> & { index?: number }) {
  const muted = "rgba(232,222,248,.52)";
  const loop = "7.5s cubic-bezier(.5,0,.25,1) infinite";
  const [time, meridiem] = departure.split(" ");
  return (
    <Shell
      index={index}
      seen={!!seen}
      wide
      style={{ background: "linear-gradient(180deg, #1c1a21 0%, #2c2636 38%, #4c3f61 78%, #5d4c76 100%)" }}
    >
      <div className="absolute inset-0 flex flex-col justify-between" style={{ padding: "7cqw 7.4cqw 7cqw" }}>
        <div className="flex justify-between" style={{ ...LABEL, fontSize: "3.6cqw", color: muted }}>
          <span>Dispatch: {departure}</span>
          <span>ETA: {arrival}</span>
        </div>

        <div>
          <div className="flex items-center" style={{ gap: "3.4cqw" }}>
            <div style={{ fontSize: "7.6cqw", fontWeight: 700, letterSpacing: "-0.01em", lineHeight: 1 }}>{from.code}</div>
            <div className="relative flex-1" style={{ height: "7cqw" }}>
              <Dots color="rgba(232,222,248,.3)" />
              <div data-gw-anim className="absolute inset-0" style={{ clipPath: "inset(0 95% 0 0)", animation: `gw-trail ${loop}` }}>
                <Dots color="#e3d4ff" />
              </div>
              <span className="absolute left-0 top-1/2 h-[1.4cqw] w-[1.4cqw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e3d4ff]" />
              <span
                className="absolute right-0 top-1/2 h-[1.4cqw] w-[1.4cqw] -translate-y-1/2 translate-x-1/2 rounded-full"
                style={{ background: "rgba(232,222,248,.55)" }}
              />
              <div
                data-gw-anim
                className="absolute top-1/2"
                style={{ left: "5%", animation: `gw-fly ${loop}`, marginTop: "-4cqw", marginLeft: "-4.5cqw" }}
              >
                <svg
                  data-gw-anim
                  viewBox="0 0 32 22"
                  style={{
                    display: "block",
                    width: "9.2cqw",
                    height: "6.4cqw",
                    animation: "gw-bob 1.2s ease-in-out infinite",
                    filter: "drop-shadow(0 0 8px rgba(227,212,255,.45))",
                  }}
                  aria-hidden
                >
                  {/* Sabzi crates in tempo bed */}
                  <circle cx="7.5" cy="6.2" r="2.2" fill="#ef4444" />
                  <circle cx="11.5" cy="5.8" r="2.4" fill="#22c55e" />
                  <circle cx="15" cy="6.4" r="2" fill="#f59e0b" />
                  {/* Tempo cargo bed */}
                  <rect x="3" y="7.5" width="14.5" height="8" rx="1.5" fill="#e3d4ff" />
                  {/* Tempo cab */}
                  <path d="M18 8.5h5.2c1.2 0 2.2.7 2.8 1.8l1.6 3.2c.2.5.4 1 .4 2v0H18V8.5Z" fill="#e3d4ff" />
                  {/* Cab window */}
                  <path d="M19.5 10h3.1l1.5 2.6h-4.6V10Z" fill="#2c2636" />
                  {/* Wheels */}
                  <circle cx="8.5" cy="16.8" r="2.8" fill="#1c1a21" stroke="#e3d4ff" strokeWidth="1.4" />
                  <circle cx="22.8" cy="16.8" r="2.8" fill="#1c1a21" stroke="#e3d4ff" strokeWidth="1.4" />
                </svg>
              </div>
            </div>
            <div style={{ fontSize: "7.6cqw", fontWeight: 700, letterSpacing: "-0.01em", lineHeight: 1 }}>{to.code}</div>
          </div>
          <div className="relative flex justify-between" style={{ ...LABEL, fontSize: "3.6cqw", marginTop: "1.6cqw", color: muted }}>
            <span>{from.city}</span>
            <span className="absolute left-1/2 -translate-x-1/2">{duration}</span>
            <span>{to.city}</span>
          </div>
        </div>

        <div className="flex items-baseline justify-between" style={{ ...LABEL, fontSize: "3.6cqw" }}>
          <span style={{ color: muted }}>{day}</span>
          <span className="tabular-nums" style={{ display: "flex", gap: "2.6cqw" }}>
            <span>
              {time} <span style={{ color: muted }}>{meridiem}</span>
            </span>
            <span>{from.code}</span>
            <span>{gate}</span>
          </span>
        </div>
      </div>
    </Shell>
  );
}

/* ---------------------------------------- board ---------------------------------------- */

export interface GlowWidgetsProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  goldenHour?: GoldenHourProps;
  steps?: StepsProps;
  humidity?: HumidityProps;
  flight?: FlightProps;
  framed?: boolean;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  location?: string;
  fontFamily?: string;
}

export function GlowWidgets({
  goldenHour,
  steps,
  humidity,
  flight,
  framed = true,
  title = "Live Telemetry",
  subtitle,
  location = "Madhya Pradesh",
  fontFamily = 'var(--font-sans), -apple-system, "SF Pro Display", "Inter", ui-sans-serif, system-ui, sans-serif',
  className,
  ...props
}: GlowWidgetsProps) {
  const ref = React.useRef<HTMLElement>(null);
  const [state, setState] = React.useState<WidgetState>({ seen: false, active: false });
  const [today, setToday] = React.useState("");

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setState((s) => ({ seen: s.seen || entry.isIntersecting, active: entry.isIntersecting })),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    setToday(new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" }));
  }, []);

  const grid = (
    <div className="w-full" style={{ containerType: "inline-size", fontFamily }}>
      <div className="grid w-full grid-cols-2" style={{ gap: "3.6cqw" }}>
        <GoldenHourWidget {...goldenHour} {...state} index={0} />
        <StepsWidget {...steps} {...state} index={1} />
        <HumidityWidget {...humidity} {...state} index={2} />
        <FlightWidget {...flight} {...state} index={3} />
      </div>
    </div>
  );

  return (
    <section
      ref={ref}
      data-active={state.active}
      className={cn("gw-root relative w-full text-[var(--foreground)]", className)}
      {...props}
    >
      <style>{STYLES}</style>
      {framed ? (
        <div
          data-gw-enter
          className="glass-surface relative mx-auto w-full max-w-[400px] border p-3 sm:p-3.5"
          style={{
            borderRadius: "min(46px, 12vw)",
            fontFamily,
            opacity: state.seen ? 1 : 0,
            transform: state.seen ? "none" : "translateY(14px)",
            transition: "opacity .7s ease, transform .9s cubic-bezier(.2,.9,.25,1)",
          }}
        >
          <header className="flex items-center justify-between gap-3 px-2.5 pb-3 pt-1.5 sm:px-3">
            <div className="min-w-0">
              <h3 className="truncate text-[18px] font-semibold leading-tight tracking-[-0.02em]">{title}</h3>
              <p className="mt-0.5 min-h-[18px] truncate text-xs text-[var(--muted-foreground)]">{subtitle ?? today}</p>
            </div>
            {location && (
              <span className="glass-inset inline-flex shrink-0 items-center gap-1.5 rounded-full py-1 pl-2 pr-2.5 text-[11px] font-medium">
                <MapPin weight="fill" className="text-[13px] text-[var(--primary)]" aria-hidden />
                {location}
              </span>
            )}
          </header>
          {grid}
        </div>
      ) : (
        <div className="mx-auto w-full max-w-[376px]">{grid}</div>
      )}
    </section>
  );
}

export default GlowWidgets;
