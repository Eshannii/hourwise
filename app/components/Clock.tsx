"use client";

import { useEffect, useState } from "react";

export default function Clock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const s = now ? now.getSeconds() : 0;
  const m = now ? now.getMinutes() : 0;
  const h = now ? now.getHours() % 12 : 0;

  const secDeg = s * 6;
  const minDeg = m * 6 + s * 0.1;
  const hourDeg = h * 30 + m * 0.5;

  return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      <circle
        cx="100"
        cy="100"
        r="96"
        fill="#2d1a42"
        stroke="#7540f5"
        strokeWidth="3"
      />
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={i}
          x1="100"
          y1="12"
          x2="100"
          y2={i % 3 === 0 ? 26 : 20}
          stroke={i % 3 === 0 ? "#defa3a" : "#ffffff"}
          strokeWidth={i % 3 === 0 ? 3 : 1.5}
          transform={`rotate(${i * 30} 100 100)`}
        />
      ))}
      <line
        x1="100"
        y1="100"
        x2="100"
        y2="58"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        transform={`rotate(${hourDeg} 100 100)`}
      />
      <line
        x1="100"
        y1="100"
        x2="100"
        y2="35"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        transform={`rotate(${minDeg} 100 100)`}
      />
      <line
        x1="100"
        y1="112"
        x2="100"
        y2="25"
        stroke="#defa3a"
        strokeWidth="2"
        strokeLinecap="round"
        transform={`rotate(${secDeg} 100 100)`}
      />
      <circle cx="100" cy="100" r="5" fill="#defa3a" />
    </svg>
  );
}
