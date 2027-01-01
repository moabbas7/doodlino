import Link from "next/link";
import { DoodlinoFace } from "@/components/doodlino/Doodlino";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="Doodlino home" className={`inline-flex items-center gap-2 rounded-lg ${className}`}>
      <DoodlinoFace size={34} className="shrink-0 text-ink" />
      <span className="text-[1.35rem] font-[720] tracking-[-0.05em] leading-none">Doodlino</span>
    </Link>
  );
}
