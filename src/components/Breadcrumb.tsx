import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumb({ trail }: { trail: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-[0.875rem] text-soft">
        {trail.map((t, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
            {t.href ? <Link href={t.href} className="hover:text-ink">{t.label}</Link> : <span aria-current="page" className="text-ink">{t.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
