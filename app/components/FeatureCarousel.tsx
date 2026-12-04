"use client";

import { useEffect, useRef, useState } from "react";

const features = [
  {
    tag: "Overview",
    title: "Full 24-hour view",
    text: "Sleep, meals, work and rest, all on one wheel.",
  },
  {
    tag: "AI",
    title: "AI auto-builder",
    text: "Describe your goals and get a balanced plan instantly.",
  },
  {
    tag: "Edit",
    title: "Drag & drop editing",
    text: "Move and resize blocks with your finger or mouse.",
  },
  {
    tag: "Rest",
    title: "Smart breaks",
    text: "Automatic buffers and rest between heavy tasks.",
  },
  {
    tag: "Lock",
    title: "Fixed blocks",
    text: "Lock classes, office hours or prayer times. The plan works around them.",
  },
  {
    tag: "Focus",
    title: "Peak-energy planning",
    text: "Puts deep work in the hours you focus best.",
  },
  {
    tag: "Start",
    title: "Ready-made templates",
    text: "Student, freelancer, fitness, exam prep and more.",
  },
  {
    tag: "Export",
    title: "Export & alarms",
    text: "PDF, image, calendar file and phone alarms.",
  },
];

const styles = [
  "bg-violet text-white",
  "bg-lime text-plum",
  "bg-[#2d1a42] text-white border border-white/10",
  "bg-[#d9c9ff] text-plum",
];

const GAP = 16; // px, must match gap-4 on the track
const SPEED = 50; // px per second (negative = move the other way)

export default function FeatureCarousel() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const n = features.length;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let step = 0; // card width + gap
    let cw = 0; // viewport width
    let offset = 0;
    let speed = 0;
    let last = performance.now();
    let raf = 0;
    let hover = false;
    let dragging = false;
    let inView = false;
    let lastX = 0;

    const wrap = (v: number) => {
      const loop = step * n;
      return loop ? ((v % loop) + loop) % loop : 0;
    };

    const render = () => {
      track.style.transform = `translate3d(${-offset}px,0,0)`;
      cardRefs.current.forEach((el, i) => {
        const inner = el?.firstElementChild as HTMLElement | null;
        if (!inner) return;
        const center = i * step + (step - GAP) / 2 - offset;
        const t = Math.min(Math.abs(center - cw / 2) / step, 1);
        inner.style.transform = `scale(${1 - 0.16 * t})`;
        inner.style.opacity = String(1 - 0.5 * t);
      });
    };

    const measure = () => {
      const first = cardRefs.current[0];
      step = first ? first.offsetWidth + GAP : 0;
      cw = viewport.clientWidth;
      render();
    };

    measure();
    // start with the first card in the center
    offset = wrap((step - GAP) / 2 - cw / 2);
    render();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (inView) {
        const target = reduce || hover || dragging ? 0 : SPEED;
        speed += (target - speed) * Math.min(dt * 6, 1);
        if (!dragging) offset = wrap(offset + speed * dt);
        render();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // run only while visible + trigger the pop-in once
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (entry.isIntersecting) setShown(true);
      },
      { threshold: 0.15 },
    );
    io.observe(viewport);

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      viewport.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      offset = wrap(offset - (e.clientX - lastX));
      lastX = e.clientX;
      render();
    };
    const onUp = () => {
      dragging = false;
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hover = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hover = false;
    };

    viewport.addEventListener("pointerdown", onDown);
    viewport.addEventListener("pointermove", onMove);
    viewport.addEventListener("pointerup", onUp);
    viewport.addEventListener("pointercancel", onUp);
    viewport.addEventListener("pointerenter", onEnter);
    viewport.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", measure);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      viewport.removeEventListener("pointerdown", onDown);
      viewport.removeEventListener("pointermove", onMove);
      viewport.removeEventListener("pointerup", onUp);
      viewport.removeEventListener("pointercancel", onUp);
      viewport.removeEventListener("pointerenter", onEnter);
      viewport.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", measure);
    };
  }, []);

  // two identical sets = seamless loop
  const items = [...features, ...features];

  return (
    <div>
      {/* heading */}
      <div className="mb-4 flex items-end justify-between gap-6 sm:mb-8">
        <h3 className="font-display text-2xl font-extrabold sm:text-3xl lg:text-4xl">
          Everything in your <span className="text-lime">timetable</span>
        </h3>
        <p className="hidden text-xs text-white/40 sm:block">
          Hover to pause · drag to move
        </p>
      </div>

      {/* marquee */}
      <div
        ref={viewportRef}
        style={{ touchAction: "pan-y" }}
        className="-mx-6 cursor-grab select-none overflow-hidden py-6 [--card-w:68vw] [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)] active:cursor-grabbing sm:[--card-w:320px] lg:[--card-w:360px]"
      >
        <div ref={trackRef} className="flex w-max gap-4 will-change-transform">
          {items.map((ft, i) => (
            <div
              key={`${ft.title}-${i}`}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              aria-hidden={i >= features.length}
              style={{
                width: "var(--card-w)",
                transitionDelay: shown
                  ? `${(i % features.length) * 90}ms`
                  : "0ms",
              }}
              className={`shrink-0 transition-all duration-700 ease-out motion-reduce:transition-none ${
                shown ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              }`}
            >
              <article
                style={{ willChange: "transform, opacity" }}
                className={`flex min-h-[250px] flex-col justify-between rounded-3xl p-5 sm:min-h-[320px] sm:p-7 ${
                  styles[i % styles.length]
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className="font-display text-5xl font-extrabold leading-none opacity-25 sm:text-6xl">
                    {String((i % features.length) + 1).padStart(2, "0")}
                  </span>
                  <span className="rounded-full border border-current px-3 py-1 text-[10px] font-bold uppercase tracking-widest opacity-70 sm:text-[11px]">
                    {ft.tag}
                  </span>
                </div>

                <div>
                  <h4 className="font-display text-xl font-extrabold leading-tight sm:text-2xl">
                    {ft.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed opacity-75 sm:mt-3 sm:text-base">
                    {ft.text}
                  </p>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
