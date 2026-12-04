export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const SNAP = 15; // minutes
export const DAY_MIN = 24 * 60;
export const HOUR_H = 56; // px per hour in the grid

export type Category = { id: string; name: string; bg: string; ink: string };

export const CATEGORIES: Category[] = [
  { id: "work", name: "Work", bg: "#7540f5", ink: "#ffffff" },
  { id: "study", name: "Study", bg: "#3b82f6", ink: "#ffffff" },
  { id: "health", name: "Health", bg: "#defa3a", ink: "#221331" },
  { id: "meals", name: "Meals", bg: "#fb923c", ink: "#221331" },
  { id: "rest", name: "Rest", bg: "#2dd4bf", ink: "#221331" },
  { id: "personal", name: "Personal", bg: "#f472b6", ink: "#221331" },
];

export const catOf = (id: string) =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];

/* day: 0 = Mon ... 6 = Sun. start/end = minutes from midnight (end up to 1440) */
export type Task = {
  id: string;
  title: string;
  day: number;
  start: number;
  end: number;
  cat: string;
};

/* 0, 15, 30 ... 1425  and  15, 30 ... 1440 */
export const TIME_STARTS = Array.from(
  { length: DAY_MIN / SNAP },
  (_, i) => i * SNAP,
);
export const TIME_ENDS = TIME_STARTS.map((m) => m + SNAP);

export function fmt(min: number) {
  const m = min % DAY_MIN; // 1440 -> 12:00 AM
  const h24 = Math.floor(m / 60);
  const mm = m % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${h24 < 12 ? "AM" : "PM"}`;
}

export function hourLabel(h: number) {
  const m = h % 24;
  const h12 = m % 12 === 0 ? 12 : m % 12;
  return `${h12} ${m < 12 ? "AM" : "PM"}`;
}

export function uid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function isTask(x: unknown): x is Task {
  if (!x || typeof x !== "object") return false;
  const { id, title, cat, day, start, end } = x as Record<string, unknown>;
  return (
    typeof id === "string" &&
    typeof title === "string" &&
    typeof cat === "string" &&
    typeof day === "number" &&
    Number.isInteger(day) &&
    day >= 0 &&
    day <= 6 &&
    typeof start === "number" &&
    typeof end === "number" &&
    start >= 0 &&
    end <= DAY_MIN &&
    end > start
  );
}

/* ---------- clash layout (side by side, like Google Calendar) ---------- */
export type Placed = Task & { lane: number; lanes: number };

export function layoutDay(tasks: Task[]): Placed[] {
  const sorted = [...tasks].sort((a, b) => a.start - b.start || b.end - a.end);
  const out: Placed[] = [];
  let cluster: Placed[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = -1;

  const flush = () => {
    const lanes = laneEnds.length;
    cluster.forEach((t) => (t.lanes = lanes));
    out.push(...cluster);
    cluster = [];
    laneEnds = [];
    clusterEnd = -1;
  };

  for (const t of sorted) {
    if (cluster.length && t.start >= clusterEnd) flush();
    let lane = laneEnds.findIndex((e) => e <= t.start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(t.end);
    } else {
      laneEnds[lane] = t.end;
    }
    cluster.push({ ...t, lane, lanes: 1 });
    clusterEnd = Math.max(clusterEnd, t.end);
  }
  flush();
  return out;
}

/* tasks that overlap a given time range on the given days */
export function findClashes(
  tasks: Task[],
  days: number[],
  start: number,
  end: number,
  ignoreId?: string,
) {
  return tasks.filter(
    (t) =>
      t.id !== ignoreId &&
      days.includes(t.day) &&
      t.start < end &&
      t.end > start,
  );
}
