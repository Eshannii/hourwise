"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function CTA() {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section className="relative -mt-10 pb-20 pt-6 sm:-mt-12 sm:pb-28 sm:pt-8">
      <div className="relative mx-auto max-w-[96rem] px-5 sm:px-8 lg:px-10">
        {/* lime pill label */}
        {/* simple label */}
        <p className="text-center text-xs font-bold uppercase tracking-[0.3em] text-lime">
          Choose how to start
        </p>

        <p className="mx-auto mt-5 max-w-2xl text-center font-display text-xl font-bold leading-snug sm:text-2xl">
          Let <span className="text-lime">AI build your day</span> from your
          goals, or set <span className="text-lime">every slot</span> yourself.
        </p>

        <div
          ref={ref}
          className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2"
        >
          {/* AI */}
          <Link
            href="/auto"
            style={
              { "--delay": "0ms", "--rot": "-6deg" } as React.CSSProperties
            }
            className={`fly-card ${inView ? "is-in" : ""} group relative flex min-h-[260px] flex-col overflow-hidden rounded-[2rem] bg-violet p-8 transition-[box-shadow,translate] hover:-translate-y-2`}
          >
            {/* big faded number */}
            <span
              aria-hidden
              className="pointer-events-none absolute -right-4 -top-6 select-none font-display text-[10rem] font-extrabold leading-none text-white/10"
            >
              AI
            </span>

            <span className="relative w-fit rounded-full bg-lime px-3 py-1 text-xs font-bold text-plum">
              RECOMMENDED
            </span>
            <h3 className="relative mt-auto font-display text-3xl font-extrabold sm:text-4xl">
              Build with AI
            </h3>
            <p className="relative mt-2 max-w-sm text-white/80">
              Tell us your goals in any language. AI creates your full 24-hour
              timetable.
            </p>
            <span className="relative mt-6 inline-flex items-center gap-2 font-bold text-lime">
              Start chatting
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime text-plum transition group-hover:translate-x-1">
                →
              </span>
            </span>
          </Link>

          {/* Manual */}
          <Link
            href="/manual"
            style={
              { "--delay": "150ms", "--rot": "6deg" } as React.CSSProperties
            }
            className={`fly-card ${inView ? "is-in" : ""} group relative flex min-h-[260px] flex-col overflow-hidden rounded-[2rem] border border-white/20 bg-white/[0.05] p-8 backdrop-blur-md transition-[box-shadow,translate] hover:-translate-y-2 hover:border-lime/70`}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -right-4 -top-6 select-none font-display text-[10rem] font-extrabold leading-none text-white/[0.06]"
            >
              M
            </span>

            <span className="relative w-fit rounded-full border border-white/30 px-3 py-1 text-xs font-bold">
              FULL CONTROL
            </span>
            <h3 className="relative mt-auto font-display text-3xl font-extrabold sm:text-4xl">
              Build manually
            </h3>
            <p className="relative mt-2 max-w-sm text-white/70">
              Set every slot and break yourself, for the whole week.
            </p>
            <span className="relative mt-6 inline-flex items-center gap-2 font-bold text-lime">
              Open editor
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-lime/60 text-lime transition group-hover:translate-x-1">
                →
              </span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
