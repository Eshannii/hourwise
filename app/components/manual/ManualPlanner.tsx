"use client";

import { useState } from "react";
import DayClock from "./DayClock";
import ExportBar from "./ExportBar";
import TableView from "./TableView";
import TaskModal, { type FormData, type ModalState } from "./TaskModal";
import WeekGrid from "./WeekGrid";
import { uid } from "./timetable";
import { useTasks } from "./useTasks";

export default function ManualPlanner() {
  const { tasks, setTasks, loaded } = useTasks();
  const [modal, setModal] = useState<ModalState | null>(null);
  const [view, setView] = useState<"table" | "calendar">("table");

  const handleSubmit = (d: FormData, editId?: string) => {
    const pieces = (day: number) =>
      d.end > 1440
        ? [
            { day, start: d.start, end: 1440 },
            { day: (day + 1) % 7, start: 0, end: d.end - 1440 },
          ]
        : [{ day, start: d.start, end: d.end }];

    if (editId) {
      const [first, ...rest] = pieces(d.days[0]);
      setTasks((prev) => [
        ...prev.map((t) =>
          t.id === editId ? { ...t, title: d.title, cat: d.cat, ...first } : t,
        ),
        ...rest.map((p) => ({ id: uid(), title: d.title, cat: d.cat, ...p })),
      ]);
    } else {
      setTasks((prev) => [
        ...prev,
        ...d.days.flatMap((day) =>
          pieces(day).map((p) => ({
            id: uid(),
            title: d.title,
            cat: d.cat,
            ...p,
          })),
        ),
      ]);
    }
    setModal(null);
  };

  const handleDelete = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setModal(null);
  };

  const clearAll = () => {
    if (window.confirm("Remove all tasks from your week?")) setTasks([]);
  };

  const printPdf = () => {
    setView("table");
    setTimeout(() => window.print(), 300);
  };

  const tab = (v: "table" | "calendar") =>
    `rounded-full px-3.5 py-1.5 text-xs font-bold transition sm:px-4 ${
      view === v ? "bg-lime text-plum" : "text-white/70 hover:text-white"
    }`;

  const btn =
    "rounded-full px-4 py-2 text-xs font-bold transition sm:px-5 sm:py-2.5 sm:text-sm";

  return (
    <main className="min-h-screen bg-plum pb-16 pt-20">
      <div className="mx-auto max-w-[96rem] px-4 sm:px-6 lg:px-8">
        <div className="no-print pop-in mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.3em] text-lime">
              Manual builder
            </p>
            <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
              Build your week
            </h1>
            <p className="mt-2 text-sm text-white/60">
              Saved automatically in this browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex rounded-full border border-white/15 p-1">
              <button
                type="button"
                onClick={() => setView("table")}
                className={tab("table")}
              >
                Table
              </button>
              <button
                type="button"
                onClick={() => setView("calendar")}
                className={tab("calendar")}
              >
                Calendar
              </button>
            </div>

            {tasks.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className={`${btn} border border-white/25 hover:border-red-300 hover:text-red-300`}
              >
                Clear all
              </button>
            )}

            <ExportBar tasks={tasks} onPrint={printPdf} />

            <button
              type="button"
              onClick={() => setModal({ mode: "add" })}
              className={`${btn} bg-lime text-plum hover:opacity-90`}
            >
              Add task
            </button>
          </div>
        </div>

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div
            className="print-area pop-in min-w-0"
            style={{ animationDelay: "120ms" }}
          >
            <h2 className="print-title hidden">Hourwise weekly timetable</h2>
            {view === "table" ? (
              <TableView
                tasks={tasks}
                loaded={loaded}
                onSelect={(task) => setModal({ mode: "edit", task })}
              />
            ) : (
              <WeekGrid
                tasks={tasks}
                loaded={loaded}
                onSelect={(task) => setModal({ mode: "edit", task })}
              />
            )}
          </div>

          <aside
            className="no-print pop-in min-w-0 xl:sticky xl:top-24"
            style={{ animationDelay: "240ms" }}
          >
            <DayClock tasks={tasks} />
          </aside>
        </div>
      </div>

      {modal && (
        <TaskModal
          key={modal.mode === "edit" ? modal.task.id : "add"}
          state={modal}
          tasks={tasks}
          onClose={() => setModal(null)}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
        />
      )}
    </main>
  );
}
