import type { Metadata } from "next";
import { Home2027 } from "@/components/nf/Home2027";

export const metadata: Metadata = { title: { absolute: "Nykaa Fashion — a fresh point of view" } };

export default function HomePage() {
  return <Home2027 />;
}
