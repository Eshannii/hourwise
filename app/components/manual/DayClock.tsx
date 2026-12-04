"use client";

import { useEffect, useMemo, useState } from "react";
import { DAYS, catOf, fmt, type Task } from "./timetable";

const CX = 150;
const CY = 150;
const R_OUT = 140;
const R_IN = 50;

const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [CX + r * Math.sin(a), CY - r * Math.cos(a)] as const;
};

function slicePath(startMin: number, endMin: number) {
  const a0 = (startMin / 1440) * 360;
  const a1 = (Math.min(endMin, 1439.9) / 1440) * 360;
  const large = a1 - a0 > 180 ? 1 : 0;
  const [x0, y0] = pt(R_OUT, a0);
  const [x1, y1] = pt(R_OUT, a1);
  const [x2, y2] = pt(R_IN, a1);
  const [x3, y3] = pt(R_IN, a0);
  return `M${x0} ${y0} A${R_OUT} ${R_OUT} 0 ${large} 1 ${x1} ${y1} L${x2} ${y2} A${R_IN} ${R_IN} 0 ${large} 0 ${x3} ${y3} Z`;
}

export default function DayClock({ tasks }: { tasks: Task[] }) {
  const [day, setDay] = useState(0);
  const [mode, setMode] = useState<"clock" | "list">("clock");
  const [now, setNow] = useState<Date | null>(null);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const d = new Date();
    setNow(d);
    setDay((d.getDay() + 6) % 7);
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const today = now ? (now.getDay() + 6) % 7 : -1;
  const nowMin = now ? now.getHours() * 60 + now.getMinutes() : 0;

  const dayTasks = useMemo(
    () => tasks.filter((t) => t.day === day).sort((a, b) => a.start - b.start),
    [tasks, day],
  );

  const handDeg = (nowMin / 1440) * 360;
  const [hx, hy] = pt(R_OUT + 6, handDeg);
  const activeTask = dayTasks.find((t) => t.id === active);

  const modeBtn = (m: "clock" | "list") =>
    `rounded-full px-3.5 py-1 text-xs font-bold transition ${
      mode === m ? "bg-lime text-plum" : "text-white/70 hover:text-white"
    }`;

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-[0.3em] text-lime">Day view</p>
        <div className="flex shrink-0 rounded-full border border-white/15 p-1">
          <button
            type="button"
            onClick={() => setMode("clock")}
            className={modeBtn("clock")}
          >
            Clock
          </button>
          <button
            type="button"
            onClick={() => setMode("list")}
            className={modeBtn("list")}
          >
            List
          </button>
        </div>
      </div>

      <h2 className="mt-3 font-display text-xl font-extrabold">
        {mode === "clock" ? "Your day as a wheel" : "Your day as a list"}
      </h2>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {DAYS.map((d, i) => (
          <button
            key={d}
            type="button"
            onClick={() => {
              setDay(i);
              setActive(null);
            }}
            className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
              i === day
                ? "bg-lime text-plum"
                : "border border-white/15 text-white/70 hover:border-white/40"
            }`}
          >
            {d}
            {i === today ? " •" : ""}
          </button>
        ))}
      </div>

      {mode === "clock" ? (
        <div className="mx-auto mt-5 w-full max-w-[400px]">
          <svg key={day} viewBox="-10 -10 320 320" className="w-full">
            <circle cx={CX} cy={CY} r={R_OUT} fill="#2d1a42" />

            {dayTasks.map((t, i) => {
              const c = catOf(t.cat);
              const span = t.end - t.start;
              const midDeg = ((t.start + t.end) / 2 / 1440) * 360;
              const [lx, ly] = pt((R_OUT + R_IN) / 2, midDeg);
              const flip = midDeg > 90 && midDeg < 270;
              const rotate = flip ? midDeg + 90 : midDeg - 90;
              const maxChars = Math.max(3, Math.floor(span / 12));
              const label =
                t.title.length > maxChars
                  ? t.title.slice(0, maxChars - 1) + "…"
                  : t.title;

              return (
                <g
                  key={t.id}
                  onClick={() => setActive(t.id === active ? null : t.id)}
                  className="slice-in cursor-pointer"
                  style={{
                    transformOrigin: `${CX}px ${CY}px`,
                    animationDelay: `${i * 45}ms`,
                    opacity: active && active !== t.id ? 0.4 : 1,
                    transition: "opacity 0.25s",
                  }}
                >
                  <path
                    d={slicePath(t.start, t.end)}
                    fill={c.bg}
                    stroke="#221331"
                    strokeWidth="2"
                  />
                  {span >= 60 && (
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="9"
                      fontWeight="700"
                      fill={c.ink}
                      transform={`rotate(${rotate} ${lx} ${ly})`}
                      style={{ pointerEvents: "none" }}
                    >
                      {label}
                    </text>
                  )}
                </g>
              );
            })}

            {[0, 6, 12, 18].map((h) => {
              const [x, y] = pt(R_OUT + 12, (h / 24) * 360);
              return (
                <text
                  key={h}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="9"
                  fill="rgba(255,255,255,0.5)"
                >
                  {String(h).padStart(2, "0")}
                </text>
              );
            })}

            <circle cx={CX} cy={CY} r={R_IN - 4} fill="#221331" />
            <text
              x={CX}
              y={activeTask ? CY - 6 : CY}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={activeTask ? 11 : 20}
              fontWeight="800"
              fill="#fff"
            >
              {activeTask
                ? activeTask.title.length > 9
                  ? activeTask.title.slice(0, 8) + "…"
                  : activeTask.title
                : "24h"}
            </text>
            <text
              x={CX}
              y={CY + (activeTask ? 10 : 14)}
              textAnchor="middle"
              fontSize={activeTask ? 6 : 8}
              fill="#defa3a"
              letterSpacing={activeTask ? 0 : 2}
            >
              {activeTask
                ? `${fmt(activeTask.start)} – ${fmt(activeTask.end % 1440 || 1440)}`
                : DAYS[day].toUpperCase()}
            </text>

            {day === today && now && (
              <g>
                <line
                  x1={CX}
                  y1={CY}
                  x2={hx}
                  y2={hy}
                  stroke="#defa3a"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx={hx} cy={hy} r="3.5" fill="#defa3a" />
              </g>
            )}
          </svg>

          <p className="mt-2 text-center text-xs text-white/40">
            {dayTasks.length === 0
              ? `No tasks on ${DAYS[day]} yet.`
              : "Tap a piece to see its time."}
            {day === today && dayTasks.length > 0
              ? " Lime hand = time now."
              : ""}
          </p>
        </div>
      ) : (
        <ul
          key={day}
          className="mt-5 max-h-[52vh] space-y-2 overflow-y-auto pr-1"
        >
          {dayTasks.length === 0 && (
            <li className="py-6 text-center text-sm text-white/50">
              No tasks on {DAYS[day]} yet.
            </li>
          )}
          {dayTasks.map((t, i) => {
            const c = catOf(t.cat);
            return (
              <li
                key={t.id}
                className="pop-in"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <button
                  type="button"
                  onClick={() => setActive(t.id === active ? null : t.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                    t.id === active
                      ? "border-lime bg-white/10"
                      : "border-white/10 hover:border-white/30"
                  }`}
                >
                  <span
                    className="h-8 w-1.5 shrink-0 rounded-full"
                    style={{ background: c.bg }}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">
                      {t.title}
                    </span>
                    <span className="block text-[11px] text-white/50">
                      {fmt(t.start)} – {fmt(t.end % 1440 || 1440)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
