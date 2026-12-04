const words = ["PLAN", "DOWNLOAD", "GET REMINDED", "MAKE TIME COUNT"];

export default function Marquee() {
  // list ko 2 baar repeat karte hain taake loop beech me na tute
  const items = [...words, ...words, ...words, ...words];

  return (
    <div className="overflow-hidden border-y border-white/10 bg-violet py-4">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {items.map((w, i) => (
              <span
                key={`${copy}-${i}`}
                className="flex items-center font-display text-lg font-extrabold uppercase tracking-widest text-white sm:text-2xl"
              >
                {w}
                <span className="mx-6 text-lime sm:mx-10">●</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
