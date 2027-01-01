"use client";
import { Count } from "@/components/Count";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CardGrid, ComponentCard } from "@/components/cards/ComponentCard";
import { EmptyState } from "@/components/EmptyState";
import { CopyButton } from "@/components/CopyButton";
import { SaveButton } from "@/components/SaveButton";
import { promptOf, loadComponentData } from "@/lib/copy";
import { useSaved } from "@/lib/saved";

type Lite = { slug: string; name: string; category: string; isNew: boolean };

export function SavedList({ items }: { items: Lite[] }) {
  const { saved, clear } = useSaved();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const map = new Map(items.map((i) => [i.slug, i]));
  const list = saved.map((s) => map.get(s)).filter(Boolean) as Lite[];

  return (
    <div className="px-4 pb-8 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="type-title text-[2.1rem] sm:text-[2.75rem]">Saved{mounted && <Count n={list.length} draw />}</h1>
          <p className="mt-3 text-[1.0625rem] text-soft">Kept in this browser only. No account, nothing sent anywhere.</p>
        </div>
        {mounted && list.length > 0 && <button type="button" onClick={() => { if (window.confirm("Remove everything from Saved?")) clear(); }} className="btn btn-plain !h-10 text-soft">Clear all</button>}
      </div>
      <h2 className="sr-only">Your saved components</h2>
      <div className="mt-8">
        {!mounted ? (
          <CardGrid>{[0, 1, 2].map((i) => <div key={i}><div className="skeleton aspect-[16/10]" /><div className="skeleton mt-3 h-5 w-40" /></div>)}</CardGrid>
        ) : list.length ? (
          <CardGrid>
            {list.map((i) => (
              <ComponentCard key={i.slug} item={i}>
                <CopyButton text={() => promptOf(i.slug)} onHover={() => { void loadComponentData(i.slug).catch(() => {}); }} label="Copy prompt" what="Prompt" className="btn btn-soft !h-9 !px-3.5 !text-[0.8125rem]" />
                <SaveButton slug={i.slug} name={i.name} compact className="btn btn-soft !h-9 !w-9 !px-0" />
              </ComponentCard>
            ))}
          </CardGrid>
        ) : (
          <EmptyState pose="hello" title="Nothing saved yet." text="Press Save on any component and it will wait for you here.">
            <Link href="/components/" className="btn btn-main">Browse components</Link>
            <Link href="/new/" className="btn btn-soft">See what&apos;s new</Link>
          </EmptyState>
        )}
      </div>
    </div>
  );
}
