import type { Metadata } from "next";
import { SavedList } from "./SavedList";
import { components } from "@/lib/data";

export const metadata: Metadata = { title: "Saved", description: "The components you saved. They are kept in this browser only.", robots: { index: false }, alternates: { canonical: "/saved/" } };

export default function Page() {
  return <SavedList items={components.map(({ slug, name, category, isNew }) => ({ slug, name, category, isNew }))} />;
}
