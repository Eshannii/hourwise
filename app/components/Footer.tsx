import Link from "next/link";

const links = [
  { href: "/manual", label: "Manual" },
  { href: "/auto", label: "Auto (AI)" },
  { href: "/#how", label: "How it works" },
  { href: "/#contact", label: "Contact" },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#12091c]">
      <div className="mx-auto max-w-[96rem] px-5 py-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <Link
              href="/"
              className="font-display text-2xl font-extrabold tracking-tight"
            >
              Hour<span className="text-lime">wise</span>
            </Link>
            <p className="mt-3 text-sm text-white/60">
              Plan your day, download your timetable and set phone alarms. Make
              time count.
            </p>
          </div>

          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/80">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition hover:text-lime">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Hourwise. All rights reserved.</p>

          <p className="text-white/60">
            Developed by{" "}
            <span className="font-bold text-lime">Nayyab Noor</span> using
            Next.js
          </p>

          <p className="rounded-full border border-white/15 px-3 py-1 text-white/60">
            Testing version
          </p>
        </div>
      </div>
    </footer>
  );
}
