import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import TimetableSection from "./components/TimetableSection";
import Marquee from "./components/Marquee";
import CTA from "./components/CTA";
import ContactSection from "./components/ContactSection";

export default function Home() {
  return (
    <>
      <Navbar />

      <Hero />
      <CTA />

      <Marquee />
      <TimetableSection />
      <ContactSection />
    </>
  );
}
