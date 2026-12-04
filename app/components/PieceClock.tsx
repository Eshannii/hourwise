"use client";

import { useEffect, useRef, useState } from "react";

type Slice = { label: string; s: number; e: number; fill: string; ink: string };

/* Edit tasks here. s/e are hours on a 24h clock (top = 00:00).
   e can go past 24 to wrap over midnight (Sleep 22 → 30 = 22:00–06:00). */
const SLICES: Slice[] = [
  { label: "Sleep", s: 22, e: 30, fill: "#3a2360", ink: "#ffffff" },
  { label: "Wake & Walk", s: 6, e: 7, fill: "#c9b6ff", ink: "#221331" },
  { label: "Gym", s: 7, e: 8, fill: "#defa3a", ink: "#221331" },
  { label: "Breakfast", s: 8, e: 9, fill: "#a98bff", ink: "#221331" },
  { label: "Deep Work", s: 9, e: 13, fill: "#7540f5", ink: "#ffffff" },
  { label: "Lunch", s: 13, e: 14, fill: "#f1ff8f", ink: "#221331" },
  { label: "Study", s: 14, e: 17, fill: "#5a30c8", ink: "#ffffff" },
  { label: "Family Time", s: 17, e: 19, fill: "#8d63ff", ink: "#ffffff" },
  { label: "Dinner", s: 19, e: 20, fill: "#cfee2e", ink: "#221331" },
  { label: "Reading", s: 20, e: 21, fill: "#4a2a96", ink: "#ffffff" },
  { label: "Plan Tomorrow", s: 21, e: 22, fill: "#d9c9ff", ink: "#221331" },
];

const R_IN = 74;
const R_OUT = 190;
const GAP = 0.7; // degrees of gap between slices

const toRad = (d: number) => (d * Math.PI) / 180;
// angle = degrees clockwise from the top
const pt = (r: number, a: number) =>
  [r * Math.sin(toRad(a)), -r * Math.cos(toRad(a))] as const;
const f = (n: number) => n.toFixed(2);
const hh = (h: number) => `${String(Math.floor(h) % 24).padStart(2, "0")}:00`;

function ringPath(a0: number, a1: number) {
  const large = a1 - a0 > 180 ? 1 : 0;
  const [x1, y1] = pt(R_OUT, a0);
  const [x2, y2] = pt(R_OUT, a1);
  const [x3, y3] = pt(R_IN, a1);
  const [x4, y4] = pt(R_IN, a0);
  return `M${f(x1)} ${f(y1)} A${R_OUT} ${R_OUT} 0 ${large} 1 ${f(x2)} ${f(y2)} L${f(x3)} ${f(y3)} A${R_IN} ${R_IN} 0 ${large} 0 ${f(x4)} ${f(y4)} Z`;
}

export default function PieceClock() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const [assembled, setAssembled] = useState(false);
  const [settled, setSettled] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const assemble = () => {
    setAssembled(true);
    later(() => setSettled(true), 1900);
  };

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          later(assemble, 400);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.current.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const replay = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setActive(null);
    setSettled(false);
    setAssembled(false);
    later(assemble, 900);
  };

  const rm = (R_IN + R_OUT) / 2;
  const current = active !== null ? SLICES[active] : null;

  return (
    <div ref={wrapRef} className="relative mx-auto w-full max-w-[520px]">
      {/* soft glow behind the clock */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[8%] rounded-full bg-violet/30 blur-3xl"
      />

      <svg
        viewBox="-232 -232 464 464"
        className="relative h-auto w-full select-none overflow-visible"
        role="img"
        aria-label="A 24-hour clock split into example tasks: sleep, gym, deep work, study, meals and more"
        onClick={() => setActive(null)}
      >
        {/* hour ticks + labels */}
        <g
          style={{
            opacity: assembled ? 1 : 0,
            transition: "opacity 0.8s ease 0.6s",
          }}
          pointerEvents="none"
        >
          {Array.from({ length: 24 }).map((_, h) => {
            const a = (h / 24) * 360;
            const [x1, y1] = pt(R_OUT + 6, a);
            const [x2, y2] = pt(R_OUT + (h % 6 === 0 ? 14 : 10), a);
            return (
              <line
                key={h}
                x1={f(x1)}
                y1={f(y1)}
                x2={f(x2)}
                y2={f(y2)}
                stroke="rgba(255,255,255,0.3)"
                strokeWidth={h % 6 === 0 ? 2 : 1}
              />
            );
          })}
          {[0, 6, 12, 18].map((h) => {
            const [x, y] = pt(R_OUT + 26, (h / 24) * 360);
            return (
              <text
                key={h}
                x={f(x)}
                y={f(y)}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="11"
                fill="rgba(255,255,255,0.55)"
              >
                {String(h).padStart(2, "0")}
              </text>
            );
          })}
        </g>

        {/* the pieces */}
        {SLICES.map((s, i) => {
          const mid = ((s.s + s.e) / 2 / 24) * 360;
          const a0 = (s.s / 24) * 360 + GAP;
          const a1 = (s.e / 24) * 360 - GAP;
          const [tx, ty] = pt(rm, mid);
          const rot = mid % 360 < 180 ? mid - 90 : mid + 90; // keep text upright

          // scattered position (deterministic, so no hydration mismatch)
          const dir = mid + ((i * 37) % 50) - 25;
          const dist = 70 + ((i * 53) % 60);
          const sx = dist * Math.sin(toRad(dir));
          const sy = -dist * Math.cos(toRad(dir));
          const spin = ((i * 71) % 80) - 40;

          const isActive = active === i;
          const nudge = isActive && settled ? 10 : 0;
          const ux = Math.sin(toRad(mid)) * nudge;
          const uy = -Math.cos(toRad(mid)) * nudge;

          const transform = assembled
            ? `translate(${f(ux)}px, ${f(uy)}px) rotate(0deg) scale(1)`
            : `translate(${f(sx)}px, ${f(sy)}px) rotate(${spin}deg) scale(0.8)`;

          const opacity = !assembled
            ? 0.9
            : active !== null && !isActive
              ? 0.45
              : 1;

          const dur = settled ? 250 : 900;
          const delay = settled ? 0 : i * 70;
          const big = s.e - s.s >= 3;

          return (
            <g
              key={s.label}
              tabIndex={0}
              aria-label={`${s.label}, ${hh(s.s)} to ${hh(s.e)}`}
              className="cursor-pointer outline-none [transform-box:fill-box] [transform-origin:center] motion-reduce:!transition-none"
              style={{
                transform,
                opacity,
                transition: `transform ${dur}ms cubic-bezier(0.2, 0.9, 0.25, 1.05) ${delay}ms, opacity 300ms ease`,
              }}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              onPointerLeave={(e) =>
                e.pointerType === "mouse" && setActive(null)
              }
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={(e) => {
                e.stopPropagation();
                setActive(i);
              }}
            >
              <path
                d={ringPath(a0, a1)}
                fill={s.fill}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
              />
              <text
                x={f(tx)}
                y={f(ty)}
                transform={`rotate(${f(rot)} ${f(tx)} ${f(ty)})`}
                textAnchor="middle"
                dominantBaseline="central"
                fill={s.ink}
                fontSize={big ? 15 : 13}
                fontWeight={700}
                pointerEvents="none"
              >
                {s.label}
              </text>
            </g>
          );
        })}

        {/* sweeping hand (one full turn = one day, in 48s) */}
        <g
          pointerEvents="none"
          style={{
            opacity: settled ? 1 : 0,
            transition: "opacity 0.6s ease",
            filter: "drop-shadow(0 0 4px #defa3a)",
          }}
        >
          <g>
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0"
              to="360"
              dur="48s"
              repeatCount="indefinite"
            />
            <line
              x1="0"
              y1={-(R_IN - 4)}
              x2="0"
              y2={-(R_OUT + 6)}
              stroke="#defa3a"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="0" cy={-(R_OUT + 6)} r="4" fill="#defa3a" />
          </g>
        </g>

        {/* center hub (tap = replay) */}
        <g
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            replay();
          }}
        >
          <circle
            r={R_IN - 10}
            fill="#221331"
            stroke="rgba(255,255,255,0.15)"
            strokeWidth="1.5"
          />
          <g
            textAnchor="middle"
            pointerEvents="none"
            style={{ fontFamily: "var(--font-syne), sans-serif" }}
          >
            {current ? (
              <>
                <text y="-6" fontSize="14" fontWeight="800" fill="#ffffff">
                  {current.label}
                </text>
                <text y="14" fontSize="11" fill="#defa3a">
                  {hh(current.s)}–{hh(current.e)}
                </text>
                <text y="30" fontSize="10" fill="rgba(255,255,255,0.6)">
                  {current.e - current.s}h
                </text>
              </>
            ) : (
              <>
                <text y="8" fontSize="34" fontWeight="800" fill="#ffffff">
                  24h
                </text>
                <text y="28" fontSize="9" letterSpacing="2" fill="#defa3a">
                  YOUR DAY
                </text>
              </>
            )}
          </g>
        </g>
      </svg>

      <p className="relative mt-4 text-center text-xs text-white/50">
        Tap a slice to see the time · tap the center to replay
      </p>
    </div>
  );
}
