import type { Metadata } from "next";
import { Browser } from "@/components/browse/Browser";
import { components, categories, totals } from "@/lib/data";

export const metadata: Metadata = {
  title: "All components",
  description: `Browse all ${totals.components} free animated React and Tailwind CSS components. Search, filter by category, and copy the code or the prompt.`,
  alternates: { canonical: "/components/" },
};

export default function Page() {
  return <Browser items={components} categories={categories} title="Components" />;
}
