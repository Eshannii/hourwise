"use client";

import { useEffect, useState } from "react";
import { isTask, type Task } from "./timetable";

const KEY = "hourwise.manual.v1";

/* tasks + auto-save in localStorage */
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);

  // load once
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) setTasks(parsed.filter(isTask));
      }
    } catch {
      /* ignore corrupted / blocked storage */
    }
    setLoaded(true);
  }, []);

  // save on every change (only after the first load, so we never overwrite with [])
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(tasks));
    } catch {
      /* storage full or blocked */
    }
  }, [tasks, loaded]);

  return { tasks, setTasks, loaded };
}
