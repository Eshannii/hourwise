"use client";

import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, DAYS, findClashes, fmt, type Task } from "./timetable";

export type ModalState = { mode: "add" } | { mode: "edit"; task: Task };

export type FormData = {
  title: string;
  start: number;
  end: number; // can be more than 1440 for overnight tasks
  cat: string;
  days: number[];
};

type Props = {
  state: ModalState;
  tasks: Task[];
  onClose: () => void;
  onSubmit: (data: FormData, editId?: string) => void;
  onDelete: (id: string) => void;
};

// Start time options (30-minute steps, full 24 hours)
const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => i * 30);

// End time label: times after midnight get "(next day)"
const fmtEnd = (m: number) =>
  m > 1440 ? `${fmt(m % 1440)} (next day)` : fmt(m % 1440);

export default function TaskModal({
  state,
  tasks,
  onClose,
  onSubmit,
  onDelete,
}: Props) {
  const editing = state.mode === "edit" ? state.task : null;

  const [title, setTitle] = useState(editing?.title ?? "");
  const [start, setStart] = useState(editing?.start ?? 9 * 60);
  const [end, setEnd] = useState(editing?.end ?? 10 * 60);
  const [cat, setCat] = useState(editing?.cat ?? CATEGORIES[0].id);

  const [days, setDays] = useState<number[]>(() =>
    editing ? [editing.day] : [(new Date().getDay() + 6) % 7],
  );

  const [error, setError] = useState("");

  const selectCls =
    "w-full rounded-xl border border-white/15 bg-plum px-3 py-2.5 text-sm text-white outline-none [color-scheme:dark] focus:border-lime";

  // Escape closes + lock page scroll
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();

    window.addEventListener("keydown", onKey);

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  // Change start time: push end forward if it is no longer after start
  const changeStart = (v: number) => {
    setStart(v);
    if (end <= v) setEnd(v + 60);
    setError("");
  };

  // Toggle days
  const toggleDay = (d: number) => {
    if (editing) {
      setDays([d]);
    } else {
      setDays((prev) =>
        prev.includes(d)
          ? prev.filter((x) => x !== d)
          : [...prev, d].sort((a, b) => a - b),
      );
    }
  };

  // Only the part of the task before midnight is checked for clashes
  const clashEnd = Math.min(end, 1440);

  const clashes = useMemo(
    () => findClashes(tasks, days, start, clashEnd, editing?.id),
    [tasks, days, start, clashEnd, editing?.id],
  );

  // Submit
  const submit = (e: React.FormEvent) => {
    e.preventDefault();

    const name = title.trim();

    if (!name) {
      return setError("Give your task a name.");
    }

    if (days.length === 0) {
      return setError("Pick at least one day.");
    }

    onSubmit({ title: name, start, end, cat, days }, editing?.id);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label={editing ? "Edit task" : "Add task"}
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-[#1d1029] p-6 shadow-2xl sm:rounded-3xl"
      >
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold">
            {editing ? "Edit task" : "Add task"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Task name */}
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-white/50">
          Task name
        </label>

        <input
          autoFocus
          value={title}
          maxLength={60}
          onChange={(e) => {
            setTitle(e.target.value);
            setError("");
          }}
          placeholder="e.g. Deep work"
          className="mb-5 w-full rounded-xl border border-white/15 bg-plum px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/30 focus:border-lime"
        />

        {/* Time */}
        <div className="mb-5 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-white/50">
              Start Time
            </label>

            <select
              value={start}
              onChange={(e) => changeStart(Number(e.target.value))}
              className={selectCls}
            >
              {TIME_OPTIONS.map((m) => (
                <option key={m} value={m} className="bg-plum text-white">
                  {fmt(m)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-white/50">
              End Time
            </label>

            <select
              value={end}
              onChange={(e) => {
                setEnd(Number(e.target.value));
                setError("");
              }}
              className={selectCls}
            >
              {Array.from({ length: 48 }, (_, i) => start + (i + 1) * 30).map(
                (m) => (
                  <option key={m} value={m} className="bg-plum text-white">
                    {fmtEnd(m)}
                  </option>
                ),
              )}
            </select>
          </div>
        </div>

        <p className="mb-5 -mt-3 text-xs text-white/40">
          You can select an end time after midnight for overnight tasks.
        </p>

        {/* Category */}
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-white/50">
          Category
        </label>

        <div className="mb-5 grid grid-cols-3 gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition ${
                cat === c.id
                  ? "border-lime bg-white/10"
                  : "border-white/10 hover:border-white/30"
              }`}
            >
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ background: c.bg }}
              />
              {c.name}
            </button>
          ))}
        </div>

        {/* Days */}
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-widest text-white/50">
            {editing ? "Day" : "Days"}
          </label>

          {!editing && (
            <div className="flex gap-3 text-xs text-white/50">
              <button
                type="button"
                onClick={() => setDays([0, 1, 2, 3, 4])}
                className="hover:text-lime"
              >
                Weekdays
              </button>

              <button
                type="button"
                onClick={() => setDays([0, 1, 2, 3, 4, 5, 6])}
                className="hover:text-lime"
              >
                Every day
              </button>

              <button
                type="button"
                onClick={() => setDays([])}
                className="hover:text-lime"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {DAYS.map((d, i) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                toggleDay(i);
                setError("");
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                days.includes(i)
                  ? "bg-lime text-plum"
                  : "border border-white/15 text-white/70 hover:border-white/40"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Clash note */}
        {clashes.length > 0 && (
          <p className="mb-4 rounded-xl border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-xs text-amber-200">
            Overlaps with{" "}
            {clashes
              .slice(0, 2)
              .map((t) => `${t.title} (${DAYS[t.day]})`)
              .join(", ")}
            {clashes.length > 2 ? ` +${clashes.length - 2} more` : ""}. They
            will show side by side.
          </p>
        )}

        {error && <p className="mb-4 text-sm text-red-300">{error}</p>}

        {/* Actions */}
        <div className="flex items-center gap-3">
          {editing && (
            <button
              type="button"
              onClick={() => onDelete(editing.id)}
              className="mr-auto rounded-full px-4 py-2.5 text-sm font-bold text-red-300 transition hover:bg-red-400/10"
            >
              Delete
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className={`rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold transition hover:border-white/50 ${
              editing ? "" : "ml-auto"
            }`}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="rounded-full bg-lime px-6 py-2.5 text-sm font-bold text-plum transition hover:opacity-90"
          >
            {editing ? "Save" : "Add"}
          </button>
        </div>
      </form>
    </div>
  );
}
