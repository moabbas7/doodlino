import { COFFEE_URL } from "@/config/links.mjs";

/** Our own doodled coffee cup: ink lines, mustard cup. The steam wiggles while its link is hovered (see .coffee-link in globals.css). */
export function CoffeeIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden focusable="false" className={`coffee-icon shrink-0 ${className}`}
      fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path className="coffee-steam" d="M8.2 2.4c-1.1 1.3 1.1 2.3 0 3.7" />
      <path className="coffee-steam coffee-steam-2" d="M12.6 1.8c-1.1 1.4 1.1 2.6 0 4.2" />
      <path fill="#EFB11D" d="M4.4 9.3q6.1-.7 12.3 0l-.9 8.1q-.4 2.5-3 2.8q-2.2.2-4.4 0q-2.6-.3-3-2.8Z" />
      <path d="M16.4 11.3q3.7-.7 3.7 2.2t-4.3 2.8" />
      <path d="M3.2 22.3q7.6-.8 15.4 0" />
    </svg>
  );
}

/** A plain link to the coffee page, in a new tab. No outside script. */
export function CoffeeLink({ className, children, label }: { className: string; children: React.ReactNode; label?: string }) {
  return (
    <a href={COFFEE_URL} target="_blank" rel="noopener noreferrer" aria-label={label} title={label ? "Buy me a coffee" : undefined} className={`coffee-link ${className}`}>
      {children}
    </a>
  );
}
