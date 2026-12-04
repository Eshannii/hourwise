"use client";

import { useState } from "react";

type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  const field =
    "w-full rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-white placeholder-white/40 outline-none transition focus:border-lime/70";

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label htmlFor="name" className="mb-2 block text-sm text-white/70">
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          maxLength={80}
          placeholder="Your name"
          className={field}
        />
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block text-sm text-white/70">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={120}
          placeholder="you@example.com"
          className={field}
        />
      </div>

      <div>
        <label htmlFor="message" className="mb-2 block text-sm text-white/70">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          maxLength={2000}
          placeholder="How can we help?"
          className={field}
        />
      </div>

      {/* hidden trap for spam bots */}
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
      />

      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-full bg-lime px-7 py-3 font-bold text-plum transition hover:opacity-90 disabled:opacity-60"
      >
        {status === "sending" ? "Sending..." : "Send message"}
      </button>

      {status === "sent" && (
        <p className="text-sm text-lime">Thanks! Your message has been sent.</p>
      )}
      {status === "error" && (
        <p className="text-sm text-red-300">
          Something went wrong. Please try again.
        </p>
      )}
    </form>
  );
}
