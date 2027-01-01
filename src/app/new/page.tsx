import type { Metadata } from "next";
import { Browser } from "@/components/browse/Browser";
import { components, categories, totals, formatDate } from "@/lib/data";

export const metadata: Metadata = {
  title: "New components",
  description: `The ${totals.new} newest animated React components on Doodlino, added ${formatDate(totals.latest)}.`,
  alternates: { canonical: "/new/" },
};

export default function Page() {
  return <Browser items={components} categories={categories} title="New" onlyNew intro={`Fresh off the crayon. Last added ${formatDate(totals.latest)}.`} />;
}
