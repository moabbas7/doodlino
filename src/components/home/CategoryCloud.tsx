"use client";
import { Count } from "@/components/Count";
import Link from "next/link";
import { useState } from "react";
import { LoopPicture } from "@/components/LoopPicture";

export type CloudCategory = { slug: string; name: string; count: number; cover: string; loop?: boolean; zoom?: boolean };

/** Big category names on the left; on desktop a picture box on the right follows the one you point at. */
export function CategoryCloud({ items }: { items: CloudCategory[] }) {
  const [active, setActive] = useState(items[0]?.slug);
  const cur = items.find((c) => c.slug === active) ?? items[0];
  if (!cur) return null;
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <ul className="flex flex-wrap content-start gap-x-5 gap-y-1">
        {items.map((c) => (
          <li key={c.slug}>
            <Link href={`/categories/${c.slug}/`} onPointerEnter={() => setActive(c.slug)} onFocus={() => setActive(c.slug)}
              className={`inline-block rounded-md py-1 text-[1.5rem] font-semibold leading-tight tracking-[-0.03em] transition-colors hover:text-ink focus-visible:text-ink ${c.slug === cur.slug ? "lg:text-ink text-soft" : "text-soft"}`}>
              {c.name}<Count n={c.count} />
            </Link>
          </li>
        ))}
      </ul>
      <div aria-hidden className="relative hidden aspect-[16/10] self-start overflow-hidden rounded-[20px] border border-line bg-stage lg:block">
        <LoopPicture key={cur.slug} cover={cur.cover} loop={cur.loop ? cur.slug : undefined} own={cur.zoom} />
      </div>
    </div>
  );
}
