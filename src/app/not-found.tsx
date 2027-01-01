import type { Metadata } from "next";
import Link from "next/link";
import { Doodlino } from "@/components/doodlino/Doodlino";
import { SearchButton } from "@/components/pages/SearchButton";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page does not exist. Go home, browse the components or search.",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="px-4 pb-8 pt-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center py-10 text-center">
        <Doodlino pose="sleeping" size={180} title="Doodlino is asleep" />
        <p className="mt-6 text-[0.875rem] font-semibold text-soft">Page not found</p>
        <h1 className="type-title mt-2 text-[2.1rem] sm:text-[2.75rem]">Shh. Nothing here.</h1>
        <p className="mt-3 text-[1.0625rem] leading-7 text-soft">This page moved, or it was never drawn. Doodlino is napping on the spot.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Link href="/" className="btn btn-main">Go home</Link>
          <Link href="/components/" className="btn btn-soft">Browse components</Link>
          <SearchButton />
        </div>
      </div>
    </div>
  );
}
