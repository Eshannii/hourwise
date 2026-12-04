"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/* ---------- same storage + task shape as /manual ---------- */
const KEY = "hourwise.manual.v1";
const SNAP = 15;
const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type Task = {
  id: string;
  title: string;
  day: number; // 0 = Mon ... 6 = Sun
  start: number; // minutes from midnight
  end: number; // up to 1440
  cat: string; // work | study | health | meals | rest | personal
};

function uid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function fmt(min: number) {
  const m = min % 1440;
  const h24 = Math.floor(m / 60);
  const mm = m % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${h24 < 12 ? "AM" : "PM"}`;
}

/* ---------- chat types ---------- */
type Msg = { from: "ai" | "me"; text: string };
type Stage =
  | "wake"
  | "sleep"
  | "namaz"
  | "work"
  | "workDays"
  | "tasks"
  | "days"
  | "focus"
  | "confirm"
  | "done";
type Focus = "morning" | "afternoon" | "night";

type Answers = {
  wake: number;
  sleep: number; // < 360 means after midnight (e.g. 60 = 1 AM)
  namaz: boolean;
  work: { start: number; end: number; days: number[] } | null;
  tasks: string[];
  taskDays: Record<string, number[]>;
  focus: Focus;
};

const EMPTY: Answers = {
  wake: 420,
  sleep: 1380,
  namaz: true,
  work: null,
  tasks: [],
  taskDays: {},
  focus: "morning",
};

const INTRO: Msg[] = [
  {
    from: "ai",
    text: "Hi! Main tumhara poore hafte ka timetable bana deti hoon. Bas kuch sawal hain.",
  },
  { from: "ai", text: "Pehle batao, roz kitne baje uthte ho?" },
];

/* ---------- options ---------- */
const WAKE_OPTS: [string, number][] = [
  ["5:00 AM", 300],
  ["6:00 AM", 360],
  ["7:00 AM", 420],
  ["8:00 AM", 480],
];
const SLEEP_OPTS: [string, number][] = [
  ["10:00 PM", 1320],
  ["11:00 PM", 1380],
  ["12:00 AM", 1440],
  ["1:00 AM", 60],
];
const WORK_OPTS: [string, { start: number; end: number } | null][] = [
  ["Nahi, kuch nahi", null],
  ["9 AM – 1 PM", { start: 540, end: 780 }],
  ["9 AM – 5 PM", { start: 540, end: 1020 }],
  ["10 AM – 6 PM", { start: 600, end: 1080 }],
  ["2 PM – 8 PM", { start: 840, end: 1200 }],
];
const FOCUS_OPTS: [string, Focus][] = [
  ["Subah", "morning"],
  ["Dopehar", "afternoon"],
  ["Raat", "night"],
];
const FOCUS_T: Record<Focus, number> = {
  morning: 540,
  afternoon: 840,
  night: 1260,
};

type Def = {
  id: string;
  label: string;
  cat: string;
  mins: number;
  heavy: boolean;
  target: (a: Answers, f: Focus) => number;
};

const CATALOG: Def[] = [
  {
    id: "study",
    label: "Study",
    cat: "study",
    mins: 120,
    heavy: true,
    target: (_a, f) => FOCUS_T[f],
  },
  {
    id: "coding",
    label: "Coding / project",
    cat: "work",
    mins: 180,
    heavy: true,
    target: (_a, f) => FOCUS_T[f],
  },
  {
    id: "exercise",
    label: "Exercise",
    cat: "health",
    mins: 60,
    heavy: false,
    target: (a) => a.wake + 90,
  },
  {
    id: "walk",
    label: "Walk",
    cat: "health",
    mins: 30,
    heavy: false,
    target: () => 1050,
  },
  {
    id: "reading",
    label: "Reading",
    cat: "personal",
    mins: 60,
    heavy: false,
    target: () => 1290,
  },
  {
    id: "hobby",
    label: "Hobby (crochet etc.)",
    cat: "personal",
    mins: 60,
    heavy: false,
    target: () => 1080,
  },
  {
    id: "family",
    label: "Family time",
    cat: "personal",
    mins: 90,
    heavy: false,
    target: () => 1230,
  },
];

const labelOf = (id: string) => CATALOG.find((c) => c.id === id)?.label ?? id;

function dayLabel(days: number[]) {
  const key = days.join(",");
  if (key === "0,1,2,3,4,5,6") return "Roz (Mon–Sun)";
  if (key === "0,1,2,3,4") return "Weekdays (Mon–Fri)";
  if (key === "5,6") return "Weekend (Sat–Sun)";
  return days.map((d) => DAY_NAMES[d]).join(", ");
}

/* ---------- the "dummy AI": builds a week from the answers ---------- */
type Iv = { s: number; e: number };

function gaps(busy: Iv[], from: number, to: number): Iv[] {
  const sorted = [...busy].sort((x, y) => x.s - y.s);
  const out: Iv[] = [];
  let cur = from;
  for (const b of sorted) {
    if (b.e <= cur) continue;
    if (b.s > cur) out.push({ s: cur, e: Math.min(b.s, to) });
    cur = Math.max(cur, b.e);
    if (cur >= to) break;
  }
  if (cur < to) out.push({ s: cur, e: to });
  return out.filter((g) => g.e > g.s);
}

function buildWeek(a: Answers) {
  const tasks: Task[] = [];
  const skipped = new Set<string>();
  const shortened = new Set<string>();
  const afterMidnight = a.sleep < 360;
  const freeEnd = afterMidnight ? 1440 : a.sleep;

  for (let day = 0; day < 7; day++) {
    const busy: Iv[] = [];
    const fits = (s: number, e: number) =>
      !busy.some((b) => b.s < e && b.e > s);
    const put = (title: string, s: number, e: number, cat: string) => {
      tasks.push({ id: uid(), title, day, start: s, end: e, cat });
      busy.push({ s, e });
    };

    // 1. sleep
    put("Sleep", afterMidnight ? a.sleep : 0, a.wake, "rest");
    if (!afterMidnight && a.sleep < 1440) put("Sleep", a.sleep, 1440, "rest");

    // 2. namaz
    if (a.namaz) {
      const times: [string, number][] = [
        ["Fajr", a.wake],
        ["Zuhr", 780],
        ["Asr", 990],
        ["Maghrib", 1110],
        ["Isha", 1215],
      ];
      for (const [name, s] of times) {
        if (s + 30 <= freeEnd && fits(s, s + 30))
          put(name, s, s + 30, "personal");
      }
    }

    // 3. meals
    const meals: [string, number][] = [
      ["Breakfast", a.wake + 30],
      ["Lunch", 810],
      ["Dinner", 1170],
    ];
    for (const [name, s] of meals) {
      if (s + 30 <= freeEnd && fits(s, s + 30)) put(name, s, s + 30, "meals");
    }

    // 4. work / uni (around the blocks above)
    if (a.work && a.work.days.includes(day)) {
      for (const g of gaps(busy, a.work.start, a.work.end)) {
        if (g.e - g.s >= 30) put("Work", g.s, g.e, "work");
      }
    }

    // 5. tasks: heavy first, closest free gap to the best time
    const place = (d: number, target: number): number | null => {
      const ideal = target - d / 2;
      let best: number | null = null;
      let bestDist = Infinity;
      for (const g of gaps(busy, a.wake, freeEnd)) {
        const hi = Math.floor((g.e - d) / SNAP) * SNAP;
        const lo = Math.ceil(g.s / SNAP) * SNAP;
        if (hi < lo) continue;
        const s = Math.min(Math.max(Math.round(ideal / SNAP) * SNAP, lo), hi);
        const dist = Math.abs(s - ideal);
        if (dist < bestDist) {
          bestDist = dist;
          best = s;
        }
      }
      return best;
    };

    const order = CATALOG.filter((c) => a.tasks.includes(c.id)).sort(
      (x, y) => Number(y.heavy) - Number(x.heavy),
    );
    for (const def of order) {
      if (!a.taskDays[def.id]?.includes(day)) continue;
      const target = def.target(a, a.focus);
      let d = def.mins;
      let s = place(d, target);
      if (s === null) {
        d = Math.max(30, Math.floor(d / 2 / SNAP) * SNAP);
        s = place(d, target);
        if (s !== null) shortened.add(def.label);
      }
      if (s === null) {
        skipped.add(def.label);
        continue;
      }
      tasks.push({
        id: uid(),
        title: def.label,
        day,
        start: s,
        end: s + d,
        cat: def.cat,
      });
      busy.push({ s, e: s + d + 15 }); // 15 min break after each task
    }
  }
  return { tasks, skipped: [...skipped], shortened: [...shortened] };
}

function hasOldTimetable() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    const p: unknown = JSON.parse(raw);
    return Array.isArray(p) && p.length > 0;
  } catch {
    return false;
  }
}

/* ---------- small UI pieces ---------- */
const chip =
  "rounded-full border border-white/25 px-4 py-2 text-sm font-bold transition hover:border-lime hover:text-lime";

function DayPicker({
  initial,
  onSubmit,
}: {
  initial: number[];
  onSubmit: (days: number[]) => void;
}) {
  const [sel, setSel] = useState<number[]>(initial);
  const toggle = (d: number) =>
    setSel((s) =>
      s.includes(d) ? s.filter((x) => x !== d) : [...s, d].sort(),
    );
  const presets: [string, number[]][] = [
    ["Roz", [0, 1, 2, 3, 4, 5, 6]],
    ["Weekdays", [0, 1, 2, 3, 4]],
    ["Weekend", [5, 6]],
  ];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {presets.map(([name, days]) => (
          <button
            key={name}
            type="button"
            onClick={() => setSel(days)}
            className={chip}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {DAY_NAMES.map((n, i) => (
          <button
            key={n}
            type="button"
            onClick={() => toggle(i)}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              sel.includes(i)
                ? "bg-lime text-plum"
                : "border border-white/25 text-white/80 hover:border-lime"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={sel.length === 0}
        onClick={() => onSubmit(sel)}
        className="rounded-full bg-lime px-5 py-2 text-sm font-bold text-plum transition hover:opacity-90 disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}

function MultiPick({ onSubmit }: { onSubmit: (ids: string[]) => void }) {
  const [sel, setSel] = useState<string[]>([]);
  const toggle = (id: string) =>
    setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {CATALOG.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => toggle(c.id)}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              sel.includes(c.id)
                ? "bg-lime text-plum"
                : "border border-white/25 text-white/80 hover:border-lime"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={sel.length === 0}
        onClick={() =>
          onSubmit(CATALOG.filter((c) => sel.includes(c.id)).map((c) => c.id))
        }
        className="rounded-full bg-lime px-5 py-2 text-sm font-bold text-plum transition hover:opacity-90 disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}

/* ---------- main component ---------- */
export default function AutoChat() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("wake");
  const [msgs, setMsgs] = useState<Msg[]>(INTRO);
  const [typing, setTyping] = useState(false);
  const [a, setA] = useState<Answers>(EMPTY);
  const [queue, setQueue] = useState<string[]>([]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, typing, stage]);

  const me = (text: string) => setMsgs((m) => [...m, { from: "me", text }]);
  const ask = (next: Stage, text: string) => {
    setTyping(true);
    setTimeout(() => {
      setMsgs((m) => [...m, { from: "ai", text }]);
      setStage(next);
      setTyping(false);
    }, 450);
  };

  const dayQ = (id: string) => `"${labelOf(id)}" kaun se dino mein karna hai?`;

  const onWake = (label: string, min: number) => {
    me(label);
    setA({ ...a, wake: min });
    ask("sleep", "Aur raat ko kitne baje sote ho?");
  };
  const onSleep = (label: string, min: number) => {
    me(label);
    setA({ ...a, sleep: min });
    ask("namaz", "Namaz ke blocks (Fajr se Isha) timetable mein daal doon?");
  };
  const onNamaz = (yes: boolean) => {
    me(yes ? "Haan, daal do" : "Nahi");
    setA({ ...a, namaz: yes });
    ask("work", "Job / uni / school hai? Kaun sa time?");
  };
  const onWork = (label: string, w: { start: number; end: number } | null) => {
    me(label);
    if (!w) {
      setA({ ...a, work: null });
      ask(
        "tasks",
        "Ab batao is hafte kaun se kaam karne hain? (jitne chahiye chuno)",
      );
    } else {
      setA({ ...a, work: { ...w, days: [] } });
      ask("workDays", "Yeh kaun se dino mein hota hai?");
    }
  };
  const onWorkDays = (days: number[]) => {
    me(dayLabel(days));
    setA({ ...a, work: a.work ? { ...a.work, days } : null });
    ask(
      "tasks",
      "Ab batao is hafte kaun se kaam karne hain? (jitne chahiye chuno)",
    );
  };
  const onTasks = (ids: string[]) => {
    me(ids.map(labelOf).join(", "));
    setA({ ...a, tasks: ids, taskDays: {} });
    setQueue(ids);
    ask("days", dayQ(ids[0]));
  };
  const onTaskDays = (days: number[]) => {
    const cur = queue[0];
    me(`${labelOf(cur)}: ${dayLabel(days)}`);
    setA({ ...a, taskDays: { ...a.taskDays, [cur]: days } });
    const rest = queue.slice(1);
    setQueue(rest);
    if (rest.length) ask("days", dayQ(rest[0]));
    else
      ask(
        "focus",
        "Kis waqt sab se zyada focus hota hai? (padhai / coding ke liye)",
      );
  };
  const onFocus = (label: string, f: Focus) => {
    me(label);
    const next = { ...a, focus: f };
    setA(next);
    const lines = [
      "Perfect! Yeh dekho:",
      `• Uthna ${fmt(next.wake)}, sona ${fmt(next.sleep)}`,
      `• Namaz: ${next.namaz ? "haan" : "nahi"}`,
      `• Work: ${
        next.work
          ? `${fmt(next.work.start)} – ${fmt(next.work.end)} (${dayLabel(next.work.days)})`
          : "nahi"
      }`,
      `• Kaam: ${next.tasks.map(labelOf).join(", ")}`,
      "",
      "Timetable bana doon?",
    ];
    if (hasOldTimetable())
      lines.push("", "⚠️ Tumhara purana manual timetable replace ho jayega.");
    ask("confirm", lines.join("\n"));
  };
  const onConfirm = () => {
    me("Haan, banao ✅");
    const { tasks, skipped, shortened } = buildWeek(a);
    try {
      localStorage.setItem(KEY, JSON.stringify(tasks));
    } catch {
      /* storage blocked */
    }
    const notes: string[] = [
      "Ho gaya! 🎉 Manual builder khol rahi hoon, wahan sab kuch edit kar sakte ho.",
    ];
    if (shortened.length)
      notes.push(
        `Time kam tha, in ka waqt chhota kiya: ${shortened.join(", ")}.`,
      );
    if (skipped.length)
      notes.push(`In ko jagah nahi mili: ${skipped.join(", ")}.`);
    ask("done", notes.join("\n"));
    setTimeout(() => router.push("/manual"), 2200);
  };
  const restart = () => {
    setMsgs(INTRO);
    setStage("wake");
    setA(EMPTY);
    setQueue([]);
    setTyping(false);
  };

  return (
    <main className="min-h-screen bg-plum pb-8 pt-20">
      <div className="mx-auto flex h-[calc(100vh-6.5rem)] max-w-2xl flex-col px-4">
        <div className="mb-4">
          <p className="mb-2 text-xs uppercase tracking-[0.3em] text-lime">
            Build with AI
          </p>
          <h1 className="font-display text-3xl font-extrabold">
            Plan your week
          </h1>
        </div>

        {/* messages */}
        <div className="flex-1 space-y-3 overflow-y-auto rounded-2xl border border-white/10 bg-[#1a0f27] p-4">
          {msgs.map((m, i) => (
            <div
              key={i}
              className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.from === "ai"
                  ? "rounded-bl-sm bg-white/10 text-white"
                  : "ml-auto rounded-br-sm bg-lime font-semibold text-plum"
              }`}
            >
              {m.text}
            </div>
          ))}
          {typing && (
            <div className="w-fit rounded-2xl rounded-bl-sm bg-white/10 px-4 py-3 text-sm text-white/60">
              typing…
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* answer area */}
        <div className="mt-4 min-h-[88px]">
          {!typing && stage === "wake" && (
            <div className="flex flex-wrap gap-2">
              {WAKE_OPTS.map(([l, v]) => (
                <button
                  key={l}
                  type="button"
                  className={chip}
                  onClick={() => onWake(l, v)}
                >
                  {l}
                </button>
              ))}
            </div>
          )}
          {!typing && stage === "sleep" && (
            <div className="flex flex-wrap gap-2">
              {SLEEP_OPTS.map(([l, v]) => (
                <button
                  key={l}
                  type="button"
                  className={chip}
                  onClick={() => onSleep(l, v)}
                >
                  {l}
                </button>
              ))}
            </div>
          )}
          {!typing && stage === "namaz" && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={chip}
                onClick={() => onNamaz(true)}
              >
                Haan, daal do
              </button>
              <button
                type="button"
                className={chip}
                onClick={() => onNamaz(false)}
              >
                Nahi
              </button>
            </div>
          )}
          {!typing && stage === "work" && (
            <div className="flex flex-wrap gap-2">
              {WORK_OPTS.map(([l, v]) => (
                <button
                  key={l}
                  type="button"
                  className={chip}
                  onClick={() => onWork(l, v)}
                >
                  {l}
                </button>
              ))}
            </div>
          )}
          {!typing && stage === "workDays" && (
            <DayPicker
              key="workDays"
              initial={[0, 1, 2, 3, 4]}
              onSubmit={onWorkDays}
            />
          )}
          {!typing && stage === "tasks" && <MultiPick onSubmit={onTasks} />}
          {!typing && stage === "days" && queue[0] && (
            <DayPicker
              key={queue[0]}
              initial={[0, 1, 2, 3, 4, 5, 6]}
              onSubmit={onTaskDays}
            />
          )}
          {!typing && stage === "focus" && (
            <div className="flex flex-wrap gap-2">
              {FOCUS_OPTS.map(([l, v]) => (
                <button
                  key={l}
                  type="button"
                  className={chip}
                  onClick={() => onFocus(l, v)}
                >
                  {l}
                </button>
              ))}
            </div>
          )}
          {!typing && stage === "confirm" && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onConfirm}
                className="rounded-full bg-lime px-5 py-2 text-sm font-bold text-plum transition hover:opacity-90"
              >
                Haan, banao ✅
              </button>
              <button type="button" className={chip} onClick={restart}>
                Dobara shuru
              </button>
            </div>
          )}
          {!typing && stage === "done" && (
            <Link
              href="/manual"
              className="inline-block rounded-full bg-lime px-5 py-2 text-sm font-bold text-plum transition hover:opacity-90"
            >
              Open manual builder
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
