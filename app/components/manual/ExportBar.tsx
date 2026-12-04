"use client";

import { useEffect, useRef, useState } from "react";
import { buildIcs, downloadFile } from "./ics";
import type { Task } from "./timetable";

export default function ExportBar({
  tasks,
  onPrint,
}: {
  tasks: Task[];
  onPrint: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [alarmMin, setAlarmMin] = useState(10);
  const [weekly, setWeekly] = useState(true);
  const boxRef = useRef<HTMLDivElement>(null);
  const empty = tasks.length === 0;

  // close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selectCls =
    "w-full rounded-xl border border-white/15 bg-plum px-3 py-2 text-sm text-white outline-none [color-scheme:dark] focus:border-lime";

  return (
    <div ref={boxRef} className="sm:relative">
      <button
        type="button"
        disabled={empty}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full border border-lime/70 px-4 py-2 text-xs font-bold text-lime transition hover:bg-lime hover:text-plum disabled:opacity-40 sm:px-5 sm:py-2.5 sm:text-sm"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 20h16" />
        </svg>
        Download
      </button>

      {open && (
        <div className="pop-in fixed inset-x-4 top-32 z-50 rounded-2xl border border-white/10 bg-[#1d1029] p-5 shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 sm:w-80">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-white/50">
            Alarm
          </label>
          <select
            value={alarmMin}
            onChange={(e) => setAlarmMin(Number(e.target.value))}
            className={selectCls}
          >
            <option value={-1}>No alarm</option>
            <option value={0}>At start time</option>
            <option value={5}>5 min before</option>
            <option value={10}>10 min before</option>
            <option value={15}>15 min before</option>
            <option value={30}>30 min before</option>
          </select>

          <label className="mt-4 flex items-center gap-2 text-sm text-white/80">
            <input
              type="checkbox"
              checked={weekly}
              onChange={(e) => setWeekly(e.target.checked)}
              className="h-4 w-4 accent-[#defa3a]"
            />
            Repeat every week
          </label>

          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                downloadFile(
                  "hourwise-timetable.ics",
                  buildIcs(tasks, { alarmMin, weekly }),
                  "text/calendar;charset=utf-8",
                );
                setOpen(false);
              }}
              className="rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-plum transition hover:opacity-90"
            >
              Calendar file (.ics)
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onPrint();
              }}
              className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold transition hover:border-lime hover:text-lime"
            >
              PDF
            </button>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-white/45">
            Open the .ics on your phone and pick your Calendar app. For PDF,
            choose &quot;Save as PDF&quot; in the print window.
          </p>
        </div>
      )}
    </div>
  );
}
