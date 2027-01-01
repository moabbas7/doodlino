import { Count } from "@/components/Count";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Props = { id: string; title: string; count?: number; noun?: string; intro: React.ReactNode; href?: string; linkLabel?: string };

/** The heading row every Home section starts with: title, optional count, one muted line and one link on the right. */
export function SectionHead({ id, title, count, noun, intro, href, linkLabel }: Props) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h2 id={id} className="type-head text-[1.75rem] sm:text-[2rem]">
          {title}
          {count !== undefined && <Count n={count} noun={noun} />}
        </h2>
        <p className="mt-2 text-[1.0625rem] text-soft">{intro}</p>
      </div>
      {href && linkLabel && (
        <Link href={href} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full text-[0.9375rem] font-semibold underline-offset-4 hover:underline">
          {linkLabel} <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}
