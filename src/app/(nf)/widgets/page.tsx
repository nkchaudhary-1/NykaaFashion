import type { Metadata } from "next";
import { WidgetLibrary } from "@/components/nf/WidgetLibrary";

export const metadata: Metadata = { title: "Widget library", description: "Every widget from the Figma Widgets page, mapped and shown once." };

export default function WidgetsPage() {
  return <WidgetLibrary />;
}
