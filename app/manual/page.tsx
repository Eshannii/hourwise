import type { Metadata } from "next";
import ManualPlanner from "../components/manual/ManualPlanner";

export const metadata: Metadata = {
  title: "Build manually | Hourwise",
};

export default function ManualPage() {
  return <ManualPlanner />;
}
