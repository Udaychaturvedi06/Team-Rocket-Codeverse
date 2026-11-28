"use client";

/* Sabzi Mandi Crowd Hero: a bustling market crowd walks past vegetable stalls,
   a mandi demand/heat signal pops over a buyer or trader, AgriTwin calculates
   net earnings after Q10 spoilage, a dispatch crate flies along an arc, and
   the mandi confirmation comes back. Adapted from 21st.dev Reachable hero. */
import { useEffect, useRef } from "react";
import { animate, stagger } from "motion";
import { ArrowDown, Flame, Leaf, Sprout } from "lucide-react";
import { UI_TEXT, type Lang } from "@/lib/i18n";

const ASSET = (id: string) =>
  `https://wbarljqnwyapytycfglm.supabase.co/storage/v1/object/public/canvas_assets/c5b084d7-d978-4942-8775-19c92226e9c1/${id}.svg`;

const PEEPS = [
  "381d6479-f5b5-49ca-82f3-474c87c62996",
  "9df39fca-20db-4273-bf7e-488d04a13321",
  "3c8ee64a-67b3-4a2c-84d5-c665c725e7c5",
  "3ccafa92-f479-4885-a6fb-0af92993b7f6",
  "735686b6-9bd5-4ab1-9fe6-59c50b5e2eb0",
  "3f775475-8920-4f55-b7c1-16bf192a0b1f",
  "b56ceaf5-7fb3-40a2-bb1a-d41c547c71ca",
  "4bd0452d-b321-4488-b57a-0c52dc73ceb1",
  "5d3553c5-a46f-4238-bcb5-02ff60b0f907",
  "6669baf9-e6d8-476b-abd4-e3d52517aee8",
  "2a2fffcb-9e4e-4610-a2ec-c2c334e29001",
  "742a5c0b-c77f-4ab3-96eb-dbca387f5ff8",
  "da0b3073-d6fd-46d2-a1f6-747fbfedf2b1",
  "d9738cd5-9685-47c4-9eab-e004c4d83776",
  "706557e0-8408-4b07-bcab-2968cf4c493e",
  "45a054f3-181d-4746-983d-12be5078e2f0",
  "38ab3806-883c-4868-9198-a1db96941d06",
  "6a165ed6-e6e5-4695-9aff-bd2cd51c4b1e",
  "c5d7e55b-3899-4297-8632-a5f6a186ac05",
  "25b3470e-e046-42f5-9b36-591d37e72d28",
].map(ASSET);

export type MandiSignal = {
  tag: string;
  tc: "caution" | "route" | "plain";
  signal: string;
  lab: string;
  line: string;
  rtag: string;
  rc: "caution" | "route" | "plain";
  reply: string;
};

const DEFAULT_MANDI_DATA: MandiSignal[] = [
  {
    tag: "Tomato Demand",
    tc: "caution",
    signal: "Sehore Mandi trader needs 500 kg Grade-A Tomato",
    lab: "AgriTwin · Net #1",
    line: "13.4% Q10 loss · Net ₹9,802 (+₹229 vs nearest) —",
    rtag: "Locked",
    rc: "route",
    reply: "Send tempo at 6 AM — locked at ₹2,400/qtl!",
  },
  {
    tag: "Pool Match",
    tc: "route",
    signal: "Ramesh & Sunita pooling 1,150 kg on NH-46",
    lab: "AgriTwin · Pool",
    line: "Shared Tempo (66% fill) · saves ₹532 freight —",
    rtag: "Joined",
    rc: "route",
    reply: "Count my 500 kg in — pickup at Sehore turn!",
  },
  {
    tag: "Heat Alert",
    tc: "caution",
    signal: "+5°C heatwave spike along Indore highway",
    lab: "AgriTwin · Reroute",
    line: "Switching to Bhopal Karond saves ₹3,120 spoilage —",
    rtag: "Saved",
    rc: "caution",
    reply: "Unloading bay #4 ready at Karond Mandi",
  },
  {
    tag: "Onion Surge",
    tc: "plain",
    signal: "Dewas Mandi modal rate jumped +₹180/qtl",
    lab: "AgriTwin · Rate",
    line: "Semi-perishable · only 0.4% transit loss —",
    rtag: "Auction",
    rc: "route",
    reply: "Bring 10 quintals before 9 AM auction!",
  },
];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400..600;1,8..60,400..600&display=swap');
.rch{--base:#f5f9f4;--c1:#b5d98c;--c2:#8cc5a6;--c3:#fde68a;--c4:#eef5e2;--ac:31,111,61;--route2:#16522d;--tint:#e6f1eb;--rline:#cfe4d8;--route:rgb(var(--ac));--panel:#ffffff;--ink:#142216;--ink2:#364a39;--muted:#546958;--dome:rgba(255,255,255,0.92);--stall-bg:rgba(255,255,255,0.72);--stall-bd:rgba(20,34,22,0.08)}
.dark .rch{--base:#080e0a;--c1:#14532d;--c2:#065f46;--c3:#92400e;--c4:#1a2e1f;--ac:34,197,94;--route2:#4ade80;--tint:#132a1b;--rline:rgba(34,197,94,0.28);--route:rgb(var(--ac));--panel:#101a13;--ink:#f4f7f2;--ink2:#c5d6c8;--muted:#96ad9b;--dome:rgba(16,26,19,0.75);--stall-bg:rgba(16,26,19,0.78);--stall-bd:rgba(255,255,255,0.08)}
.rch,.rch *{box-sizing:border-box}
.rch{position:relative;width:100%;display:flex;flex-direction:column;justify-content:space-between;min-height:clamp(600px,calc(100svh - 64px),840px);overflow:hidden;background:var(--base);color:var(--ink);font-family:var(--font-sans),Inter,ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.rch .bg{position:absolute;inset:0;overflow:hidden;background:var(--base)}
.rch .bg i{position:absolute;border-radius:50%;opacity:.26;will-change:transform}
.rch .b1{left:-14%;top:46%;width:58%;height:84%;background:radial-gradient(closest-side,var(--c1),transparent 72%);animation:rch-d1 24s ease-in-out infinite alternate}
.rch .b2{left:24%;top:56%;width:54%;height:76%;background:radial-gradient(closest-side,var(--c2),transparent 72%);animation:rch-d2 28s ease-in-out infinite alternate}
.rch .b3{right:-16%;top:40%;width:56%;height:88%;background:radial-gradient(closest-side,var(--c3),transparent 72%);animation:rch-d3 26s ease-in-out infinite alternate}
.rch .b4{left:52%;top:50%;width:26%;height:36%;background:radial-gradient(closest-side,var(--c4),transparent 72%);animation:rch-d2 20s ease-in-out infinite alternate-reverse}
.rch .dome{position:absolute;left:-28%;right:-28%;top:-54%;height:112%;border-radius:50%;background:radial-gradient(closest-side,var(--dome) 64%,transparent 100%)}
.rch .grain{position:absolute;inset:0;width:100%;height:100%;opacity:.05}
@keyframes rch-d1{to{transform:translate(9%,-7%) scale(1.08)}}
@keyframes rch-d2{to{transform:translate(-8%,-5%) scale(1.1)}}
@keyframes rch-d3{to{transform:translate(-7%,6%) scale(1.06)}}
.rch .fx{position:absolute;z-index:4;left:0;top:0;width:100%;height:100%;pointer-events:none}
.rch .hero{position:relative;z-index:6;padding-top:clamp(22px,4vh,46px);text-align:center;padding-left:16px;padding-right:16px}
.rch .kick{display:inline-flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;max-width:100%;font-size:clamp(10px,1.1vw,11.5px);font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}
.rch .kick i{width:7px;height:7px;flex-shrink:0;border-radius:50%;background:var(--route);box-shadow:0 0 0 4px rgba(var(--ac),.18)}
.rch h1{margin:clamp(10px,1.5vh,14px) auto 0;max-width:980px;font-family:"Source Serif 4",ui-serif,Georgia,serif;font-size:clamp(32px,5.2vw,78px);line-height:1.04;letter-spacing:-0.03em;font-weight:500}
.rch h1 .w{display:inline-block}
.rch h1 em{font-style:italic;color:var(--route)}
.rch .ph{position:relative;white-space:nowrap}
.rch .ph::after{content:"";position:absolute;z-index:-1;left:-.04em;right:-.04em;bottom:.09em;height:.28em;border-radius:.08em;background:var(--rline);transform:scaleX(0);transform-origin:0 50%;opacity:0}
.rch .ph.hit::after{animation:rch-mark 1.8s cubic-bezier(.5,0,.2,1)}
.rch .ph.lit::after{transform:none;opacity:1}
@keyframes rch-mark{0%{transform:scaleX(0);opacity:1}28%{transform:scaleX(1);opacity:1}76%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}
.rch .lead{max-width:720px;margin:clamp(10px,1.8vh,18px) auto 0;font-size:clamp(14px,1.4vw,17px);line-height:1.55;color:var(--muted)}
.rch .ctas{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 12px;margin-top:clamp(14px,2.2vh,24px)}
.rch .hub-row{position:relative;z-index:6;display:flex;flex-direction:column;align-items:center;margin-top:clamp(16px,2.6vh,28px);pointer-events:none}
.rch .beacon{position:relative;z-index:5;width:clamp(46px,4.5vw,58px);height:clamp(46px,4.5vw,58px)}
.rch .btile{width:100%;height:100%;border-radius:16px;background:var(--route);color:#fff;display:grid;place-items:center;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 0 5px rgba(255,255,255,.45),0 0 0 6px rgba(var(--ac),.18),0 18px 34px -12px rgba(var(--ac),.7)}
.dark .rch .btile{color:#051409;box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 0 0 5px rgba(16,26,19,.65),0 0 0 6px rgba(var(--ac),.22),0 18px 34px -12px rgba(var(--ac),.5)}
.rch .compose{position:relative;z-index:6;margin-top:10px;height:30px;width:100%;pointer-events:none}
.rch .cen{position:absolute;left:50%;top:0;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 24px)}
.rch .cbox{display:flex;align-items:center;gap:8px;max-width:calc(100vw - 24px);height:30px;padding:0 13px 0 5px;border-radius:999px;background:rgba(255,255,255,.68);-webkit-backdrop-filter:blur(16px) saturate(160%);backdrop-filter:blur(16px) saturate(160%);border:1px solid rgba(255,255,255,.75);box-shadow:0 14px 30px -14px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.8);font-size:12.5px;color:var(--ink);white-space:nowrap;overflow:hidden;transform:scale(0);transform-origin:50% 0}
.rch .cbox .txt{overflow:hidden;text-overflow:ellipsis}
.dark .rch .cbox{background:rgba(16,26,19,.66);border-color:rgba(255,255,255,.18);box-shadow:0 14px 30px -14px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.15)}
.rch .cbox .lab{flex-shrink:0;height:20px;padding:0 8px;border-radius:999px;background:var(--tint);color:var(--route2);font:600 11px/20px var(--font-mono),ui-monospace,monospace}
.rch .caret{flex-shrink:0;width:1.5px;height:14px;margin-left:-4px;background:var(--route);animation:rch-blink 1s steps(1) infinite}
@keyframes rch-blink{50%{opacity:0}}
.rch .stage{position:relative;width:100%;height:clamp(220px,33vh,335px);margin-top:4px;flex-shrink:0}
.rch .stalls{position:absolute;z-index:1;left:0;right:0;top:0;height:68px;display:flex;justify-content:space-around;align-items:flex-end;gap:8px;padding:0 3%;pointer-events:none;opacity:.88}
.rch .stall{width:min(170px,22%);min-width:0;display:flex;flex-direction:column;align-items:center}
.rch .awning{width:100%;height:16px;border-radius:6px 6px 2px 2px;background:repeating-linear-gradient(90deg,rgba(var(--ac),.75) 0 14px,rgba(245,158,11,.75) 14px 28px);box-shadow:0 4px 10px rgba(0,0,0,.08)}
.rch .stall-body{width:92%;height:40px;background:var(--stall-bg);border:1px solid var(--stall-bd);border-top:none;border-radius:0 0 8px 8px;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 6px;overflow:hidden}
.rch .crate{display:flex;gap:3px;align-items:center;padding:3px 6px;border-radius:5px;background:rgba(var(--ac),.12);font-size:10px;font-weight:700;color:var(--ink2);white-space:nowrap}
.rch .v-dot{width:7px;height:7px;flex-shrink:0;border-radius:50%}
.rch .crowd{position:absolute;z-index:2;left:0;right:0;top:24px;bottom:0;pointer-events:none}
.rch .pw{position:absolute;left:0}
.rch .pe{width:100%;height:100%;will-change:transform;transform-origin:50% 88%}
.rch .hp{position:relative;width:100%;height:100%}
.rch .pw img{display:block;width:100%;height:100%;transition:filter .45s,transform .5s cubic-bezier(.3,1.6,.5,1)}
.dark .rch .pw img{filter:brightness(1.05)}
.rch .ok{position:absolute;left:64%;top:8%;width:24px;height:24px;border-radius:50%;background:var(--route);box-shadow:0 0 0 2.5px var(--panel),0 6px 12px -4px rgba(var(--ac),.6);display:grid;place-items:center;transform:scale(0);transition:transform .45s cubic-bezier(.3,1.7,.5,1)}
.rch .ok svg{width:13px;height:13px}
.rch .pw.done .ok{transform:scale(1)}
.rch .tip{position:absolute;z-index:5;left:0;top:0;pointer-events:none;will-change:transform}
.rch .tip .cen{top:auto;bottom:0}
.rch .tbox{position:relative;display:flex;align-items:center;gap:8px;height:36px;padding:0 13px 0 7px;border-radius:12px;background:rgba(255,255,255,.72);-webkit-backdrop-filter:blur(16px) saturate(160%);backdrop-filter:blur(16px) saturate(160%);border:1px solid rgba(255,255,255,.78);box-shadow:0 18px 40px -16px rgba(0,0,0,.32),0 2px 6px -2px rgba(0,0,0,.12),inset 0 1px 0 rgba(255,255,255,.85);font-size:12.5px;font-weight:600;color:var(--ink);white-space:nowrap;transform:scale(0);transform-origin:50% 100%}
.dark .rch .tbox{background:rgba(16,26,19,.7);border-color:rgba(255,255,255,.18);box-shadow:0 18px 40px -16px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.16)}
.rch .tbox::after{content:"";position:absolute;left:50%;bottom:-5px;width:9px;height:9px;margin-left:-5px;background:var(--panel);border-right:1px solid var(--stall-bd);border-bottom:1px solid var(--stall-bd);transform:rotate(45deg)}
.rch .tbox.reply{font-weight:500}
.rch .tg{display:inline-flex;align-items:center;height:22px;padding:0 7px;border-radius:6px;font-size:11.5px;font-weight:600}
.rch .tg.caution{color:#92400e;background:#fef3c7}
.rch .tg.route{color:#166534;background:#dcfce7}
.rch .tg.plain{color:#374151;background:#f3f4f6}
.dark .rch .tg.caution{color:#fcd34d;background:rgba(245,158,11,0.18)}
.dark .rch .tg.route{color:#4ade80;background:rgba(34,197,94,0.18)}
.dark .rch .tg.plain{color:#d1d5db;background:rgba(255,255,255,0.1)}
@media (max-width:640px){
  .rch{min-height:600px}
  .rch .stall{width:44%;max-width:155px}
  .rch .stall:nth-child(n+3){display:none}
  .rch .cbox{font-size:11px;padding:0 10px 0 5px;gap:6px}
  .rch .cbox .lab{font-size:10px;padding:0 6px}
  .rch .tbox{height:auto;min-height:30px;padding:5px 10px 5px 6px;font-size:11px;max-width:calc(100vw - 28px);white-space:normal;line-height:1.25;text-align:left}
  .rch .tg{flex-shrink:0;height:20px;font-size:10.5px}
}
@media (prefers-reduced-motion:reduce){.rch *{animation:none!important;transition:none!important}}
`;

const MANDI_STALLS = [
  { label: "Tamatar", color: "#ef4444", sub: "₹2,400/qtl" },
  { label: "Pyaaz", color: "#a855f7", sub: "₹1,950/qtl" },
  { label: "Aloo", color: "#eab308", sub: "₹1,620/qtl" },
  { label: "Hari Sabzi", color: "#22c55e", sub: "Fresh Crate" },
];

export interface SabziMandiCrowdHeroProps {
  data?: MandiSignal[];
  onQuickHeatwave?: () => void;
  winnerName?: string;
  extraVsNearest?: number;
  lang?: Lang;
  className?: string;
}

export function SabziMandiCrowdHero({
  data = DEFAULT_MANDI_DATA,
  onQuickHeatwave,
  winnerName,
  extraVsNearest,
  lang = "en",
  className = "",
}: SabziMandiCrowdHeroProps) {
  const t = UI_TEXT[lang];
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current!;
    const $ = (s: string) => root.querySelector(s) as HTMLElement;
    const frozen =
      !!navigator.webdriver || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const A: typeof animate | null = frozen ? null : animate;
    let seed = frozen ? 11 : (Math.random() * 1e9) | 0;
    const rnd = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const ease = (k: number) =>
      k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

    const fx = $(".fx") as HTMLCanvasElement;
    const g = fx.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const btile = $(".btile");
    const crowd = $(".crowd");
    let W = root.clientWidth;
    let H = root.clientHeight;
    let BX = W / 2;
    let BY = 380;
    let TOP = 460;
    let BH = 300;
    const crowdScale = () => Math.min(1, Math.max(0.56, W / 960));

    const P: any[] = [];
    const size = () => {
      const rr = root.getBoundingClientRect();
      W = root.clientWidth;
      H = root.clientHeight;
      fx.width = W * dpr;
      fx.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const br = btile.getBoundingClientRect();
      const cr = crowd.getBoundingClientRect();
      BX = br.left - rr.left + br.width / 2;
      BY = br.top - rr.top + br.height / 2;
      TOP = cr.top - rr.top;
      BH = cr.height || 280;
      const sc = crowdScale();
      for (const p of P) {
        p.w = (140 + (p.t - 31.8) * 2.5) * sc;
        p.h = p.w * 1.35;
        p.el.style.width = `${p.w.toFixed(1)}px`;
        p.el.style.height = `${p.h.toFixed(1)}px`;
      }
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(root);

    const getAC = () =>
      getComputedStyle(root).getPropertyValue("--ac").trim() || "31,111,61";

    crowd.innerHTML = "";
    const fade = (p: any) =>
      `contrast(${(0.48 + 0.34 * p.depth).toFixed(2)}) brightness(${(
        1 / (0.76 + 0.14 * p.depth)
      ).toFixed(2)})`;

    function place(p: any, anywhere: boolean) {
      p.t = 34 + rnd() * 52;
      p.depth = (p.t - 34) / 52;
      p.w = (140 + (p.t - 31.8) * 2.5) * crowdScale();
      p.h = p.w * 1.35;
      p.dir = rnd() < 0.5 ? 1 : -1;
      p.speed = 108 / (12 + rnd() * 26);
      p.x = anywhere ? -4 + rnd() * 108 : p.dir > 0 ? -10 : 110;
      p.v = 1;
      p.state = "walk";
      p.reached = false;
      p.ph = rnd() * 6.283;
      p.f = 1.5 + p.speed * 0.22;
      p.bob = 0;
      p.px = (p.x / 100) * W;
      p.el.className = "pw";
      p.el.style.cssText = `top:${p.t.toFixed(2)}%;width:${p.w.toFixed(
        1
      )}px;height:${p.h.toFixed(1)}px;z-index:${p.t | 0}`;
      p.img.src = PEEPS[(rnd() * PEEPS.length) | 0];
      p.img.style.filter = fade(p);
      p.img.style.transform = `scaleX(${p.dir})`;
    }

    const crowdCount = W <= 640 ? 18 : 28;
    for (let i = 0; i < crowdCount; i++) {
      const el = document.createElement("div");
      el.innerHTML =
        '<div class="pe"><div class="hp"><img alt="" draggable="false" decoding="async"><i class="ok"><svg viewBox="0 0 24 24"><path fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg></i></div></div>';
      crowd.appendChild(el);
      const p = {
        el,
        pe: el.firstChild as HTMLElement,
        hp: el.firstChild!.firstChild as HTMLElement,
        img: el.querySelector("img")!,
      };
      place(p, true);
      P.push(p);
    }

    const head = (p: any) => [
      p.px,
      TOP + (BH * p.t) / 100 - p.h / 2 + p.h * 0.3 + p.bob,
    ];

    const S: any[] = [0, 1, 2].map(() => {
      const tip = document.createElement("div");
      tip.className = "tip";
      tip.innerHTML = '<div class="cen"><div class="tbox"></div></div>';
      root.appendChild(tip);
      return { tip, box: tip.querySelector(".tbox"), p: null };
    });

    const cbox = $(".cbox");
    const clab = $(".cbox .lab");
    const ctxt = $(".cbox .txt");
    let comp: any = null;

    const pop = (el: HTMLElement, on: boolean) => {
      if (A)
        A(
          el,
          { scale: on ? [0, 1] : [1, 0], opacity: on ? [0, 1] : [1, 0] },
          on ? { type: "spring", stiffness: 420, damping: 22 } : { duration: 0.2 }
        );
      else {
        el.style.transform = `scale(${on ? 1 : 0})`;
        el.style.opacity = on ? "1" : "0";
      }
    };

    const flip = (s: any) => {
      const d = s.d;
      const set = () => {
        s.box.className = "tbox reply";
        s.box.innerHTML = `<span class="tg ${d.rc}">${d.rtag}</span>“${d.reply}”`;
      };
      if (A)
        A(s.box, { rotateX: [0, 90] }, { duration: 0.14, ease: "easeIn" }).then(
          () => {
            set();
            A(
              s.box,
              { rotateX: [-90, 0] },
              { type: "spring", stiffness: 480, damping: 20 }
            );
          }
        );
      else set();
    };

    const hop = (p: any) => {
      if (A)
        A(
          p.hp,
          { y: [0, -24, 0], scale: [1, 1.06, 1] },
          { duration: 0.6, ease: [0.3, 0, 0.3, 1] }
        );
    };
    const bump = (k: number) => {
      if (A)
        A(btile, { scale: [1, k, 1] }, { duration: 0.45, ease: [0.3, 0, 0.2, 1] });
    };
    const hit = (c: string) => {
      if (frozen) return;
      const e = $("." + c);
      if (!e) return;
      e.classList.remove("hit");
      void e.offsetWidth;
      e.classList.add("hit");
    };

    let side = 1;
    let di = 0;
    let nextAt = 0.5;

    function pick() {
      const act = S.filter((s) => s.p).map((s) => s.p.px);
      const cx = W / 2;
      const minCenter = Math.min(115, W * 0.14);
      const minPeer = Math.min(360, W * 0.42);
      const ok = (p: any) => {
        if (p.state !== "walk" || p.reached || p.t < 46) return false;
        const f = p.px + ((p.dir * p.speed) / 100) * W * 2.4;
        return (
          p.px > W * 0.12 &&
          p.px < W * 0.88 &&
          f > W * 0.08 &&
          f < W * 0.92 &&
          Math.abs(p.px - cx) > minCenter &&
          act.every((a) => Math.abs(a - p.px) > minPeer)
        );
      };
      let c = P.filter(ok);
      const pref = c.filter((p) => (p.px - cx) * side > 0);
      if (pref.length) c = pref;
      if (!c.length) return null;
      side = -side;
      return c[(rnd() * c.length) | 0];
    }

    function start(now: number) {
      const s = S.find((s) => !s.p);
      if (!s) {
        nextAt = now + 0.2;
        return;
      }
      const p = pick();
      if (!p) {
        nextAt = now + 0.3;
        return;
      }
      s.p = p;
      s.d = data[di++ % data.length];
      s.t0 = now;
      s.st = 0;
      s.ly = 0;
      nextAt = now + 2.4;
      p.state = "locked";
      p.el.style.zIndex = 200;
      p.img.style.filter = "none";
      p.img.style.transform = `scaleX(${p.dir}) scale(1.07)`;
    }

    /* Produce crate parcel flying along the bezier arc */
    const crateParcel = (
      x: number,
      y: number,
      rot: number,
      sc: number,
      col: string,
      alFn: (o: number) => string
    ) => {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.scale(sc, sc);
      g.globalAlpha = 1;
      g.setLineDash([]);
      g.shadowColor = alFn(0.55);
      g.shadowBlur = 16;
      g.fillStyle = "#fff";
      g.strokeStyle = col;
      g.lineWidth = 2;
      g.lineJoin = "round";
      g.beginPath();
      g.roundRect(-14, -10, 28, 20, 4);
      g.fill();
      g.shadowBlur = 0;
      g.stroke();
      // crate slats + tomato/sabzi dots
      g.beginPath();
      g.moveTo(-14, -2);
      g.lineTo(14, -2);
      g.stroke();
      g.fillStyle = "#ef4444";
      g.beginPath();
      g.arc(-5, -6, 3, 0, 6.2832);
      g.fill();
      g.fillStyle = "#22c55e";
      g.beginPath();
      g.arc(3, -6, 3, 0, 6.2832);
      g.fill();
      g.fillStyle = "#f59e0b";
      g.beginPath();
      g.arc(9, -6, 2.5, 0, 6.2832);
      g.fill();
      g.restore();
    };

    function drawReach(s: any, a: number, now: number, hx: number, hy: number) {
      const AC = getAC();
      const COL = `rgb(${AC})`;
      const al = (o: number) => `rgba(${AC},${o})`;
      const p = s.p;
      const P0 = [BX, BY];
      const P1 = [
        (P0[0] + hx) / 2,
        Math.min(BY, hy) - (26 + Math.abs(hx - P0[0]) * 0.07),
      ];
      const B = (u: number) => {
        const v = 1 - u;
        return [
          v * v * P0[0] + 2 * v * u * P1[0] + u * u * hx,
          v * v * P0[1] + 2 * v * u * P1[1] + u * u * hy,
        ];
      };
      const seg = (u0: number, u1: number, n: number) => {
        g.beginPath();
        for (let i = 0; i <= n; i++) {
          const q = B(u0 + ((u1 - u0) * i) / n);
          i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]);
        }
        g.stroke();
      };

      g.strokeStyle = COL;
      g.lineCap = "round";
      if (a < 3.75) {
        const R = p.w * 0.27;
        const k = Math.min(1, a / 0.5);
        const e = 1 - Math.pow(1 - k, 3);
        g.save();
        g.translate(hx, hy);
        g.rotate(now * 1.2);
        g.globalAlpha = 0.9 * k;
        g.lineWidth = 2;
        g.setLineDash([R * 0.5, R * 0.285]);
        g.beginPath();
        g.arc(0, 0, R * (2.2 - 1.2 * e), 0, 6.2832);
        g.stroke();
        g.restore();
      }
      if (a < 6.2) {
        g.save();
        g.lineWidth = 1.2;
        if (a < 3.75) {
          g.globalAlpha = 0.55;
          g.setLineDash([3, 6]);
          g.lineDashOffset = -now * 24;
          seg(0, Math.min(1, a / 0.6), 28);
        } else {
          g.globalAlpha = 0.35 * Math.min(1, (6.2 - a) / 0.4);
          seg(0, 1, 28);
        }
        g.restore();
      }
      if (a >= 2.9 && a < 3.75) {
        const u = ease((a - 2.9) / 0.85);
        g.save();
        g.shadowColor = al(0.8);
        g.shadowBlur = 14;
        for (let i = 0; i < 14; i++) {
          const u1 = u - (0.46 * i) / 14;
          const u0 = u - (0.46 * (i + 1)) / 14;
          if (u1 <= 0) break;
          const f = 1 - i / 14;
          g.globalAlpha = f * 0.22;
          g.lineWidth = 16 * f;
          seg(Math.max(0, u0), u1, 3);
          g.globalAlpha = f * 0.95;
          g.lineWidth = 6 * f + 1;
          seg(Math.max(0, u0), u1, 3);
        }
        g.restore();
        const q = B(u);
        const q2 = B(Math.min(1, u + 0.02));
        const dx = q2[0] - q[0];
        crateParcel(
          q[0],
          q[1],
          Math.atan2(q2[1] - q[1], Math.abs(dx) || 1e-6) *
            (dx >= 0 ? 1 : -1) *
            0.55,
          Math.min(1, (a - 2.9) / 0.15),
          COL,
          al
        );
      }
      if (a >= 3.75 && a < 4.4) {
        const k = (a - 3.75) / 0.65;
        const e = 1 - Math.pow(1 - k, 3);
        g.save();
        g.globalAlpha = 1 - k;
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(hx, hy, p.w * 0.2 + e * p.w * 0.32, 0, 6.2832);
        g.stroke();
        g.lineWidth = 2;
        for (let i = 0; i < 10; i++) {
          const an = (i / 10) * 6.2832 + s.t0;
          const r0 = p.w * 0.3 + e * p.w * 0.22;
          const r1 = r0 + 12 * (1 - k);
          g.beginPath();
          g.moveTo(hx + Math.cos(an) * r0, hy + Math.sin(an) * r0);
          g.lineTo(hx + Math.cos(an) * r1, hy + Math.sin(an) * r1);
          g.stroke();
        }
        g.restore();
      }
      if (a >= 5.3 && a < 6) {
        const u = 1 - ease((a - 5.3) / 0.7);
        g.save();
        for (let i = 0; i < 8; i++) {
          const u0 = u + (0.22 * i) / 8;
          const u1 = u + (0.22 * (i + 1)) / 8;
          if (u0 >= 1) break;
          g.globalAlpha = (1 - i / 8) * 0.7;
          g.lineWidth = 3 * (1 - i / 10);
          seg(u0, Math.min(1, u1), 3);
        }
        const q = B(u);
        g.globalAlpha = 1;
        g.shadowColor = al(0.8);
        g.shadowBlur = 12;
        g.fillStyle = COL;
        g.beginPath();
        g.arc(q[0], q[1], 6, 0, 6.2832);
        g.fill();
        g.shadowBlur = 0;
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(q[0], q[1], 2.4, 0, 6.2832);
        g.fill();
        g.restore();
      }
    }

    let mx = 0;
    let tmx = 0;
    const onMove = (e: PointerEvent) => {
      tmx = (e.clientX - root.getBoundingClientRect().left) / W - 0.5;
    };
    addEventListener("pointermove", onMove);

    function tick(now: number, dt: number, draw: boolean) {
      const AC = getAC();
      const al = (o: number) => `rgba(${AC},${o})`;
      mx += (tmx - mx) * Math.min(1, dt * 4);
      for (const p of P) {
        const tv = p.state === "walk" ? 1 : p.state === "locked" ? 0.45 : 0;
        p.v += (tv - p.v) * Math.min(1, dt * 5);
        p.x += p.dir * p.speed * p.v * dt;
        if ((p.x > 111 || p.x < -11) && p.state === "walk") place(p, false);
        const s = Math.sin(now * Math.PI * p.f + p.ph);
        p.bob = -Math.abs(s) * (1.5 + 2.5 * p.depth) * p.v;
        p.px = (p.x / 100) * W - mx * p.depth * W * 0.02;
        if (draw)
          p.pe.style.transform = `translate3d(${(p.px - p.w / 2).toFixed(
            1
          )}px,${(-p.h / 2 + p.bob).toFixed(1)}px,0) rotate(${(
            s *
            0.7 *
            p.v
          ).toFixed(2)}deg)`;
      }
      if (now >= nextAt) start(now);
      if (draw) g.clearRect(0, 0, W, H);
      for (const s of S) {
        if (!s.p) continue;
        const a = now - s.t0;
        const p = s.p;
        const d = s.d;
        if (s.st < 1 && a >= 0.9) {
          s.st = 1;
          s.box.className = "tbox";
          s.box.innerHTML = `<span class="tg ${d.tc}">${d.tag}</span>${d.signal}`;
          pop(s.box, true);
        }
        if (s.st < 2 && a >= 1.8) {
          s.st = 2;
          comp = { d, t0: now, n: -1 };
          clab.textContent = d.lab;
          ctxt.textContent = "";
          pop(cbox, true);
        }
        if (s.st < 3 && a >= 2.9) {
          s.st = 3;
          if (comp && comp.d === d) {
            pop(cbox, false);
            comp = null;
          }
          bump(1.16);
          hit("p1");
        }
        if (s.st < 4 && a >= 3.75) {
          s.st = 4;
          p.state = "read";
          p.reached = true;
          p.img.style.filter = `drop-shadow(0 0 14px ${al(0.6)})`;
          hop(p);
        }
        if (s.st < 5 && a >= 4.45) {
          s.st = 5;
          flip(s);
          hit("p2");
        }
        if (s.st < 6 && a >= 6) {
          s.st = 6;
          bump(1.1);
          p.el.classList.add("done");
        }
        if (s.st < 7 && a >= 6.7) {
          s.st = 7;
          pop(s.box, false);
          p.state = "walk";
          p.el.style.zIndex = p.t | 0;
          p.img.style.transform = `scaleX(${p.dir})`;
          p.img.style.filter = `drop-shadow(0 0 8px ${al(0.45)})`;
        }
        if (a >= 7.1) {
          s.p = null;
          continue;
        }
        if (draw) {
          const [hx, hy] = head(p);
          s.hx = hx;
          s.ty = hy - p.h * 0.21 - 14;
          let lift = 0;
          for (const o of S)
            if (
              o !== s &&
              o.p &&
              o.t0 < s.t0 &&
              Math.abs(o.hx - hx) < 350 &&
              Math.abs(o.ty - s.ty) < 58
            )
              lift = W <= 640 ? -62 : -46;
          s.ly += (lift - s.ly) * Math.min(1, dt * 8);
          const tipX = W <= 640 ? W / 2 : Math.max(185, Math.min(W - 185, hx));
          s.tip.style.transform = `translate(${tipX.toFixed(1)}px,${(
            s.ty + s.ly
          ).toFixed(1)}px)`;
          drawReach(s, a, now, hx, hy);
        }
      }
      if (comp) {
        const L = comp.d.line;
        const n = Math.ceil(Math.min(1, (now - comp.t0) / 0.8) * L.length);
        if (n !== comp.n) {
          comp.n = n;
          ctxt.textContent = L.slice(0, n);
        }
      }
    }

    let raf = 0;
    if (frozen) {
      let i = 0;
      for (; i < 1500; i++) {
        tick(i / 60, 1 / 60, false);
        if (
          i > 420 &&
          S.filter((s) => s.p).length > 1 &&
          S.some((s) => s.p && i / 60 - s.t0 > 3.32 && i / 60 - s.t0 < 3.4)
        )
          break;
      }
      tick(i / 60, 0, true);
      $(".p1")?.classList.add("lit");
    } else {
      animate(
        root.querySelectorAll("h1 .w"),
        { opacity: [0, 1], y: [28, 0], filter: ["blur(10px)", "blur(0px)"] },
        { duration: 0.9, ease: [0.2, 0.7, 0.2, 1], delay: stagger(0.08) }
      );
      animate(
        root.querySelectorAll(".kick,.lead,.ctas"),
        { opacity: [0, 1], y: [16, 0] },
        { duration: 0.8, ease: [0.2, 0.7, 0.2, 1], delay: stagger(0.1, { startDelay: 0.2 }) }
      );
      animate(
        btile,
        { scale: [0, 1] },
        { type: "spring", stiffness: 300, damping: 16, delay: 0.5 }
      );
      animate(crowd, { opacity: [0, 1] }, { duration: 0.9 });

      let inView = true;
      const io = new IntersectionObserver((entries) => {
        inView = entries.some((e) => e.isIntersecting);
      });
      io.observe(root);

      let last = performance.now();
      let now = 0;
      const loop = (ms: number) => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(0.25, Math.max(0, (ms - last) / 1000));
        last = ms;
        if (!inView || document.hidden) return;
        now += dt;
        tick(now, dt, true);
      };
      raf = requestAnimationFrame(loop);

      return () => {
        io.disconnect();
        cancelAnimationFrame(raf);
        ro.disconnect();
        removeEventListener("pointermove", onMove);
        S.forEach((s) => s.tip.remove());
        crowd.innerHTML = "";
      };
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("pointermove", onMove);
      S.forEach((s) => s.tip.remove());
      crowd.innerHTML = "";
    };
  }, [data]);

  return (
    <section ref={ref} className={`rch border-b border-[var(--border)] ${className}`}>
      <style>{CSS}</style>
      <div className="bg" aria-hidden="true">
        <i className="b1" />
        <i className="b2" />
        <i className="b3" />
        <i className="b4" />
        <div className="dome" />
      </div>

      <div className="hero">
        <span className="kick">
          <i />
          {t.heroPill}
        </span>

        <h1 className={lang === "hi" ? "!leading-[1.16]" : ""}>
          {lang === "hi" ? (
            <>
              <span className="ph p1">
                <span className="w">बेचें</span> <span className="w">वहाँ</span>
              </span>{" "}
              <span className="ph p2">
                <em>
                  <span className="w">जहाँ</span> <span className="w">शुद्ध</span>{" "}
                  <span className="w">कमाई</span>
                </em>
              </span>{" "}
              <span className="w">बचे।</span>
            </>
          ) : (
            <>
              <span className="ph p1">
                <span className="w">Sell</span> <span className="w">where</span>
              </span>{" "}
              <span className="ph p2">
                <em>
                  <span className="w">net</span> <span className="w">earnings</span>
                </em>
              </span>{" "}
              <span className="w">survive.</span>
            </>
          )}
        </h1>

        <p className="lead">
          {t.heroLead}
        </p>

        <div className="ctas">
          <a
            href="#simulator"
            className="group relative inline-flex h-12 items-center gap-2.5 overflow-hidden rounded-2xl border border-amber-300/45 bg-gradient-to-b from-[#1e7a42] via-[#166534] to-[#114d28] pl-2.5 pr-5 text-sm font-bold text-[#f7fceb] shadow-[0_4px_0_#0b351b,0_14px_26px_-10px_rgba(22,101,52,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_0_#0b351b,0_18px_30px_-10px_rgba(22,101,52,0.65)] active:translate-y-[3px] active:shadow-[0_1px_0_#0b351b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            {/* Subtle plowed-furrow field lines */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
              preserveAspectRatio="none"
              viewBox="0 0 240 48"
            >
              <path
                d="M0 36 Q60 30 120 36 T240 36 M0 43 Q60 37 120 43 T240 43"
                fill="none"
                stroke="#fde68a"
                strokeWidth="1.2"
              />
            </svg>
            {/* Morning sunlight sheen */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-amber-200/25 to-transparent transition-transform duration-700 group-hover:translate-x-[320%]"
            />
            <span className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-amber-300/40 bg-amber-400/20 text-amber-200 shadow-inner transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105">
              <Sprout className="h-4 w-4" />
            </span>
            <span className="relative tracking-tight">{t.heroCtaPrimary}</span>
            <ArrowDown className="relative h-4 w-4 text-amber-200 transition-transform duration-300 group-hover:translate-y-0.5" />
          </a>

          <button
            type="button"
            onClick={onQuickHeatwave}
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)]/85 px-5 text-sm font-semibold text-[var(--foreground)] backdrop-blur-sm transition hover:border-amber-500/60 hover:text-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <Flame className="h-4 w-4 text-amber-500" />
            {t.heroCtaHeat}
          </button>
        </div>
      </div>

      {/* Center AgriTwin Hub Beacon + Live Compose Pill */}
      <div className="hub-row" aria-hidden="true">
        <div className="beacon">
          <div className="btile">
            <Leaf className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
        </div>
        <div className="compose">
          <div className="cen">
            <div className="cbox">
              <span className="lab" />
              <span className="txt" />
              <i className="caret" />
            </div>
          </div>
        </div>
      </div>

      {/* Sabzi Mandi Stalls Backdrop & Walking Crowd Stage */}
      <div className="stage" aria-hidden="true">
        <div className="stalls">
          {MANDI_STALLS.map((stall) => (
            <div key={stall.label} className="stall">
              <div className="awning" />
              <div className="stall-body">
                <div className="crate">
                  <span className="v-dot" style={{ background: stall.color }} />
                  <span>{stall.label}</span>
                </div>
                <span className="hidden font-mono-tabular text-[9.5px] text-[var(--muted-foreground)] sm:inline">
                  {stall.sub}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="crowd" />
      </div>
      <canvas className="fx" aria-hidden="true" />
    </section>
  );
}

export default SabziMandiCrowdHero;
