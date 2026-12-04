import PieceClock from "./PieceClock";
import FeatureCarousel from "./FeatureCarousel";
import Reveal from "./Reveal";

const steps = [
  {
    title: "Tell us your goals",
    text: "Sleep 8 hours, gym, 4 hours of deep work. Type it in or pick from presets.",
  },
  {
    title: "Pick AI or manual",
    text: "AI drafts a full 24-hour plan in seconds, or you drag the blocks into place yourself.",
  },
  {
    title: "Download & get reminded",
    text: "Save it as PDF, image or calendar file, then set alarms on your phone.",
  },
];

export default function TimetableSection() {
  return (
    <section
      id="how"
      className="relative overflow-hidden bg-plum py-20 sm:py-28"
    >
      {/* graph-paper grid */}
      <div
        aria-hidden
        className="grid-bg pointer-events-none absolute inset-0"
      />

      {/* violet glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-20 h-[32rem] w-[32rem] rounded-full bg-violet/20 blur-[120px]"
      />

      <div className="relative mx-auto max-w-[96rem] px-5 sm:px-8 lg:px-10">
        <div className="grid items-center gap-x-12 gap-y-12 lg:grid-cols-2">
          {/* heading */}
          <Reveal className="order-1 lg:col-start-1 lg:row-start-1 lg:self-end">
            <p className="mb-4 text-xs uppercase tracking-[0.3em] text-lime">
              How it works
            </p>
            <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Slice your day into{" "}
              <span className="text-lime">time that counts</span>
            </h2>
            <p className="mt-5 max-w-xl text-white/70 sm:text-lg">
              Tell Hourwise what matters. It turns your goals into a clean
              24-hour wheel you can tweak, download and actually live by.
            </p>
          </Reveal>

          {/* animated clock */}
          <Reveal
            delay={150}
            className="order-2 lg:col-start-2 lg:row-span-2 lg:row-start-1"
          >
            <PieceClock />
          </Reveal>

          {/* steps */}
          <ol className="order-3 space-y-6 lg:col-start-1 lg:row-start-2 lg:self-start">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 120}>
                <li className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-lime/60 font-display text-sm font-extrabold text-lime">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold">
                      {s.title}
                    </h3>
                    <p className="mt-1 text-sm text-white/70 sm:text-base">
                      {s.text}
                    </p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>

        {/* features carousel */}
        <Reveal className="mt-20 sm:mt-28">
          <FeatureCarousel />
        </Reveal>
      </div>
    </section>
  );
}
