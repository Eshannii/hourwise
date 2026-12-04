import ContactForm from "./ContactForm";
import Reveal from "./Reveal";

export default function ContactSection() {
  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-plum py-20 sm:py-28"
    >
      <div
        aria-hidden
        className="grid-bg pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-10 h-[28rem] w-[28rem] rounded-full bg-violet/25 blur-[120px]"
      />

      <div className="relative mx-auto grid max-w-[96rem] gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:px-10">
        <Reveal>
          <p className="mb-4 text-xs uppercase tracking-[0.3em] text-lime">
            Contact
          </p>
          <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            Let&apos;s <span className="text-lime">talk</span>
          </h2>
          <p className="mt-5 max-w-md text-white/70 sm:text-lg">
            Found a bug, have an idea or just want to say hi? Send a message and
            it will land straight in our inbox.
          </p>
        </Reveal>

        <Reveal delay={150}>
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <ContactForm />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
