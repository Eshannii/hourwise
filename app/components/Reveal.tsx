"use client";

import { useEffect, useRef, useState } from "react";

export default function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0, rootMargin: "-12% 0px -12% 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    // outer div never moves, so the observer always sees a stable position
    <div ref={ref} className={className}>
      <div
        style={{ "--delay": `${delay}ms` } as React.CSSProperties}
        className={`reveal ${inView ? "is-in" : ""}`}
      >
        {children}
      </div>
    </div>
  );
}
