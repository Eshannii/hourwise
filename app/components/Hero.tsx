import Clock from "./Clock";

/* Corridor is anchored to the clock, so its apex is always the clock's center */
function Corridor() {
  return (
    <div aria-hidden className="corridor">
      <div className="walls">
        <div className="wall wall-left" />
        <div className="wall wall-right" />
      </div>
      <div className="center-glow" />
      <div className="edge-lines">
        <div className="edge edge-left" />
        <div className="edge edge-right" />
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#12091c]">
      <div className="mx-auto flex min-h-svh w-full max-w-none flex-col items-center justify-center px-4 pb-12 pt-24 text-center sm:pb-16 sm:pt-28">
        <p className="anim-below mb-6 text-[10px] uppercase tracking-[0.3em] text-white/70 sm:text-xs">
          Plan · Download · Get reminded
        </p>

        <div className="hero-fs w-full">
          <div className="hero-grid">
            <h1
              className="hero-make anim-left font-display font-extrabold leading-none"
              style={{ animationDelay: "200ms" }}
            >
              MAKE
            </h1>

            <div className="hero-clock relative shrink-0">
              {/* walls stay fixed, only the clock animates */}
              <Corridor />
              <div
                className="anim-clock h-full w-full"
                style={{ animationDelay: "0ms" }}
              >
                <Clock />
              </div>
            </div>

            <h1
              className="hero-count anim-right font-display font-extrabold leading-none"
              style={{ animationDelay: "350ms" }}
            >
              COUNT
            </h1>

            <p
              className="hero-time anim-below font-display text-[1em] font-extrabold leading-none tracking-widest text-lime md:text-[0.85em]"
              style={{ animationDelay: "650ms" }}
            >
              TIME
            </p>
          </div>
        </div>

        <p
          className="anim-below mt-8 max-w-xl text-sm text-white/80 sm:mt-10 sm:text-base md:text-lg"
          style={{ animationDelay: "850ms" }}
        >
          Tell us your goals, get a full 24-hour timetable, download it and set
          alarms on your phone. Your day, your rhythm.
        </p>
      </div>

      {/* bottom fade into page background (above corridor, below content) */}
      <div className="pointer-events-none absolute inset-0 z-[-5] bg-gradient-to-b from-transparent via-transparent to-plum" />
    </section>
  );
}
