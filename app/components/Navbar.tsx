"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const links = [
  { href: "/manual", label: "Manual" },
  { href: "/auto", label: "Auto (AI)" },
  { href: "/how-to-use", label: "How it works" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  // close menu on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="absolute inset-x-0 top-0 z-50 w-full bg-transparent">
      <nav className="mx-auto grid max-w-7xl grid-cols-3 items-center px-4 py-4 sm:px-6 sm:py-5">
        {/* left: hamburger */}
        <div className="justify-self-start">
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="group flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/10"
          >
            <span className="relative block h-4 w-6">
              <span
                className={`absolute left-0 h-0.5 w-6 rounded bg-white transition-all duration-300 group-hover:bg-lime ${
                  open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 top-1/2 h-0.5 w-6 -translate-y-1/2 rounded bg-white transition-all duration-300 group-hover:bg-lime ${
                  open ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 h-0.5 w-6 rounded bg-white transition-all duration-300 group-hover:bg-lime ${
                  open ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"
                }`}
              />
            </span>
          </button>
        </div>

        {/* center: logo */}
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="justify-self-center font-display text-xl font-extrabold tracking-tight sm:text-2xl"
        >
          Hour<span className="text-lime">wise</span>
        </Link>

        {/* right: CTA */}
        <div className="justify-self-end">
          <Link
            href="/auto"
            className="whitespace-nowrap rounded-full bg-lime px-4 py-2 text-xs font-bold text-plum transition hover:opacity-90 sm:px-5 sm:text-sm"
          >
            Plan my day
          </Link>
        </div>
      </nav>

      {/* click-outside backdrop (only while open) */}
      {open && (
        <div
          className="fixed inset-0 -z-10"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      {/* dropdown: absolute, so it never adds height to the header */}
      <div className="pointer-events-none absolute inset-x-0 top-full">
        <div
          className={`mx-auto max-w-7xl px-4 transition duration-300 sm:px-6 ${
            open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
          }`}
        >
          <ul
            aria-hidden={!open}
            className={`w-full max-w-xs rounded-2xl border border-white/10 bg-plum/90 p-3 backdrop-blur-md ${
              open ? "pointer-events-auto" : ""
            }`}
          >
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-3 font-display text-lg font-bold text-white/90 transition hover:bg-white/5 hover:text-lime"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
