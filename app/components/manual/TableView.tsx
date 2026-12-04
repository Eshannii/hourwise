"use client";

import { useEffect, useMemo, useState } from "react";
import { DAYS, catOf, fmt, type Task } from "./timetable";

type Props = {
  tasks: Task[];
  loaded: boolean;
  onSelect: (task: Task) => void;
};

const dur = (m: number) => {
  const h = Math.floor(m / 60);
  const r = m % 60;
  return h && r ? `${h}h ${r}m` : h ? `${h}h` : `${r}m`;
};

export default function TableView({ tasks, loaded, onSelect }: Props) {
  const [today, setToday] = useState(-1);
  const [mDay, setMDay] = useState(0);

  // client only, avoids hydration mismatch
  useEffect(() => {
    const t = (new Date().getDay() + 6) % 7;
    setToday(t);
    setMDay(t);
  }, []);

  const rows = useMemo(() => {
    const map = new Map<string, { start: number; end: number }>();
    tasks.forEach((t) =>
      map.set(`${t.start}-${t.end}`, { start: t.start, end: t.end }),
    );
    return [...map.entries()]
      .map(([key, v]) => ({ key, ...v }))
      .sort((a, b) => a.start - b.start || a.end - b.end);
  }, [tasks]);

  const dayTasks = useMemo(
    () => tasks.filter((t) => t.day === mDay).sort((a, b) => a.start - b.start),
    [tasks, mDay],
  );

  const cols = "grid-cols-[7rem_repeat(7,minmax(0,1fr))]";

  return (
    <div className="relative">
      {/* ---------- phone: one day at a time ---------- */}
      <div className="md:hidden">
        <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
          {DAYS.map((d, i) => (
            <button
              key={d}
              type="button"
              onClick={() => setMDay(i)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                i === mDay
                  ? "bg-lime text-plum"
                  : "border border-white/15 text-white/70"
              }`}
            >
              {d}
              {i === today ? " •" : ""}
            </button>
          ))}
        </div>

        <ul key={mDay} className="space-y-2.5">
          {dayTasks.length === 0 && (
            <li className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-8 text-center text-sm text-white/55">
              {loaded && tasks.length === 0
                ? "Your week is empty. Tap Add task to begin."
                : `Nothing planned for ${DAYS[mDay]}.`}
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
                  onClick={() => onSelect(t)}
                  className="flex w-full items-stretch overflow-hidden rounded-2xl text-left"
                  style={{
                    background: `color-mix(in srgb, ${c.bg} 24%, #1a0f27)`,
                    boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${c.bg} 35%, transparent)`,
                  }}
                >
                  <span
                    className="w-1.5 shrink-0"
                    style={{ background: c.bg }}
                  />
                  <span className="flex w-24 shrink-0 flex-col justify-center px-3 py-3">
                    <span className="text-sm font-bold text-white">
                      {fmt(t.start)}
                    </span>
                    <span className="text-[11px] text-white/50">
                      to {fmt(t.end % 1440 === 0 ? 1440 : t.end)}
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-1 items-center justify-between gap-2 py-3 pr-3">
                    <span className="line-clamp-2 break-words text-sm font-semibold leading-tight text-white">
                      {t.title}
                    </span>
                    <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/65">
                      {dur(t.end - t.start)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* ---------- desktop / tablet: full week table ---------- */}
      <div className="hidden md:block">
        <div className="max-h-[72vh] min-h-[320px] overflow-auto rounded-2xl border border-white/10 bg-[#1a0f27]">
          <div className="min-w-[760px]">
            <div
              className={`sticky top-0 z-20 grid ${cols} border-b border-white/10 bg-[#221331]`}
            >
              <div className="sticky left-0 z-30 bg-[#221331] px-3 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/40">
                Time
              </div>
              {DAYS.map((d, i) => (
                <div
                  key={d}
                  className={`flex items-center justify-center gap-1.5 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] ${
                    i === today ? "text-lime" : "text-white/60"
                  }`}
                >
                  {d}
                  {i === today && (
                    <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                  )}
                </div>
              ))}
            </div>

            {rows.map((r, ri) => (
              <div
                key={r.key}
                className={`grid ${cols} border-b border-white/5 ${
                  ri % 2 ? "bg-white/[0.02]" : ""
                }`}
              >
                <div className="sticky left-0 z-10 flex h-[4.5rem] flex-col justify-center border-r border-white/5 bg-[#1a0f27] px-3">
                  <span className="whitespace-nowrap text-sm font-bold text-white">
                    {fmt(r.start)}
                  </span>
                  <span className="whitespace-nowrap text-[11px] text-white/45">
                    to {fmt(r.end % 1440 === 0 ? 1440 : r.end)}
                  </span>
                  <span className="mt-0.5 w-fit rounded-full bg-white/10 px-2 py-px text-[10px] font-semibold text-white/60">
                    {dur(r.end - r.start)}
                  </span>
                </div>

                {DAYS.map((d, di) => {
                  const t = tasks.find(
                    (x) =>
                      x.day === di && x.start === r.start && x.end === r.end,
                  );
                  const c = t ? catOf(t.cat) : null;
                  return (
                    <div
                      key={d}
                      className={`h-[4.5rem] p-1.5 ${
                        di === today ? "bg-lime/[0.04]" : ""
                      }`}
                    >
                      {t && c && (
                        <button
                          type="button"
                          onClick={() => onSelect(t)}
                          title={t.title}
                          className="pop-in group flex h-full w-full items-center overflow-hidden rounded-xl text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                          style={{
                            animationDelay: `${ri * 50 + di * 30}ms`,
                            background: `color-mix(in srgb, ${c.bg} 24%, #1a0f27)`,
                            boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${c.bg} 35%, transparent)`,
                          }}
                        >
                          <span
                            className="h-full w-1.5 shrink-0"
                            style={{ background: c.bg }}
                          />
                          <span className="line-clamp-2 break-words px-3 text-[13px] font-semibold leading-tight text-white">
                            {t.title}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {loaded && tasks.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="rounded-2xl border border-white/10 bg-plum/90 px-6 py-5 text-center backdrop-blur">
              <p className="font-display text-lg font-extrabold">
                Your week is empty
              </p>
              <p className="mt-1 text-sm text-white/60">
                Press <span className="text-lime">Add task</span> to place your
                first row.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
