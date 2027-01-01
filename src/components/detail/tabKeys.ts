import type { KeyboardEvent } from "react";

/** Arrow keys, Home and End for a row of tabs. Moves focus and picks the tab. */
export function tabKeys<T extends string | number>(e: KeyboardEvent<HTMLElement>, ids: readonly T[], current: T, pick: (id: T) => void) {
  const i = ids.indexOf(current);
  let n = -1;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % ids.length;
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + ids.length) % ids.length;
  else if (e.key === "Home") n = 0;
  else if (e.key === "End") n = ids.length - 1;
  if (n < 0) return;
  e.preventDefault();
  pick(ids[n]);
  const tabs = e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]');
  tabs[n]?.focus();
}
