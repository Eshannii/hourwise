import type { Task } from "./timetable";

const BYDAY = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
const pad = (n: number) => String(n).padStart(2, "0");

// date + minutes -> 20261204T093000 (floating time, follows the phone's timezone)
function stamp(date: Date, min: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + Math.floor(min / 1440));
  const m = min % 1440;
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(
    Math.floor(m / 60),
  )}${pad(m % 60)}00`;
}

const esc = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");

// lines longer than 75 chars must be folded
function fold(line: string) {
  const out: string[] = [];
  let s = line;
  while (s.length > 73) {
    out.push(s.slice(0, 73));
    s = " " + s.slice(73);
  }
  out.push(s);
  return out.join("\r\n");
}

export function buildIcs(
  tasks: Task[],
  opts: { alarmMin: number; weekly: boolean },
) {
  const today = new Date();
  const todayIdx = (today.getDay() + 6) % 7;
  const nowStamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Hourwise//Timetable//EN",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:Hourwise Timetable",
  ];

  for (const t of tasks) {
    // first date that falls on this task's weekday (today or later)
    const date = new Date(today);
    date.setDate(today.getDate() + ((t.day - todayIdx + 7) % 7));

    lines.push(
      "BEGIN:VEVENT",
      `UID:${t.id}@hourwise`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${stamp(date, t.start)}`,
      `DTEND:${stamp(date, t.end)}`,
      `SUMMARY:${esc(t.title)}`,
    );
    if (opts.weekly) lines.push(`RRULE:FREQ=WEEKLY;BYDAY=${BYDAY[t.day]}`);
    if (opts.alarmMin >= 0) {
      lines.push(
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        `DESCRIPTION:${esc(t.title)}`,
        opts.alarmMin === 0 ? "TRIGGER:PT0S" : `TRIGGER:-PT${opts.alarmMin}M`,
        "END:VALARM",
      );
    }
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

export function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
