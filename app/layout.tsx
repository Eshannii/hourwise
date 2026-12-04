import type { Metadata } from "next";
import { Inter, Syne } from "next/font/google";
import "./globals.css";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hourwise | Make time count",
  description: "Plan your day, download your timetable and set phone alarms.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${syne.variable} h-full antialiased`}
    >
      <Navbar />
      <body className="min-h-full flex flex-col grain">{children}</body>
      <Footer />
    </html>
  );
}
