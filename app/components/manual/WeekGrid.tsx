"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  DAYS,
  HOUR_H,
  catOf,
  fmt,
  hourLabel,
  layoutDay,
  type Task,
} from "./timetable";

type Props = {
  tasks: Task[];
  loaded: boolean;
  onSelect: (task: Task) => void;
};

const COLS = "grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]";
const TOTAL_H = 24 * HOUR_H;

const gridLines =
  `repeating-linear-gradient(to bottom, transparent 0, transparent ${HOUR_H - 1}px, rgba(255,255,255,0.08) ${HOUR_H - 1}px, rgba(255,255,255,0.08) ${HOUR_H}px),` +
  `repeating-linear-gradient(to bottom, transparent 0, transparent ${HOUR_H / 2 - 1}px, rgba(255,255,255,0.03) ${HOUR_H / 2 - 1}px, rgba(255,255,255,0.03) ${HOUR_H / 2}px)`;

export default function WeekGrid({ tasks, loaded, onSelect }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState<Date | null>(null);

  // start the view at 7 AM
  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: HOUR_H * 7 });
  }, []);

  // "now" line + today highlight (client only, avoids hydration mismatch)
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const today = now ? (now.getDay() + 6) % 7 : -1;
  const nowMin = now ? now.getHours() * 60 + now.getMinutes() : -1;

  const byDay = useMemo(
    () => DAYS.map((_, d) => layoutDay(tasks.filter((t) => t.day === d))),
    [tasks],
  );

  return (
    <div className="relative">
      <div
        ref={scrollerRef}
        className="relative h-[72vh] min-h-[420px] overflow-auto rounded-2xl border border-white/10 bg-[#1a0f27]"
      >
        <div className="min-w-[760px]">
          {/* day header */}
          <div
            className={`sticky top-0 z-30 grid ${COLS} border-b border-white/10 bg-plum`}
          >
            <div className="sticky left-0 z-40 bg-plum" />
            {DAYS.map((d, i) => (
              <div
                key={d}
                className={`py-3 text-center text-xs font-bold uppercase tracking-widest ${
                  i === today ? "text-lime" : "text-white/60"
                }`}
              >
                {d}
                {i === today && (
                  <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-lime align-middle" />
                )}
              </div>
            ))}
          </div>

          {/* body */}
          <div className={`grid ${COLS} py-3`}>
            {/* time labels */}
            <div
              className="sticky left-0 z-20 bg-[#1a0f27]"
              style={{ height: TOTAL_H }}
            >
              {Array.from({ length: 25 }).map((_, h) => (
                <span
                  key={h}
                  className="absolute right-2 -translate-y-1/2 whitespace-nowrap text-[10px] text-white/40"
                  style={{ top: h * HOUR_H }}
                >
                  {hourLabel(h)}
                </span>
              ))}
            </div>

            {/* day columns */}
            {DAYS.map((d, di) => (
              <div
                key={d}
                className={`relative border-l border-white/10 ${
                  di === today ? "bg-lime/[0.03]" : ""
                }`}
                style={{ height: TOTAL_H, backgroundImage: gridLines }}
              >
                {byDay[di].map((t) => {
                  const c = catOf(t.cat);
                  const h = ((t.end - t.start) / 60) * HOUR_H;
                  const w = 100 / t.lanes;
                  const tiny = h < 30;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSelect(t)}
                      title={`${t.title} · ${fmt(t.start)} – ${fmt(t.end)}`}
                      className={`absolute overflow-hidden rounded-lg text-left leading-tight shadow-md ring-1 ring-black/10 transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                        tiny ? "px-1.5 py-0 text-[10px]" : "p-1.5 text-xs"
                      }`}
                      style={{
                        top: (t.start / 60) * HOUR_H + 1,
                        height: Math.max(h - 2, 14),
                        left: `calc(${t.lane * w}% + 2px)`,
                        width: `calc(${w}% - 4px)`,
                        background: c.bg,
                        color: c.ink,
                      }}
                    >
                      <span className="block truncate font-bold">
                        {t.title}
                      </span>
                      {h >= 40 && (
                        <span className="block truncate opacity-80">
                          {fmt(t.start)} – {fmt(t.end)}
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* current time line */}
                {di === today && nowMin >= 0 && (
                  <div
                    className="pointer-events-none absolute inset-x-0 z-10 h-px bg-lime"
                    style={{ top: (nowMin / 60) * HOUR_H }}
                  >
                    <span className="absolute -left-1 -top-[3px] h-2 w-2 rounded-full bg-lime" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* empty state */}
      {loaded && tasks.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
          <div className="rounded-2xl border border-white/10 bg-plum/90 px-6 py-5 text-center backdrop-blur">
            <p className="font-display text-lg font-extrabold">
              Your week is empty
            </p>
            <p className="mt-1 text-sm text-white/60">
              Press <span className="text-lime">Add task</span> to place your
              first block.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
