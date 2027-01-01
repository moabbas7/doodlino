"use client";

import WindowLightHero from "@/components/ui/window-light-hero";

const button = "grid h-13 place-items-center rounded-full px-7 font-semibold outline-none transition-opacity hover:opacity-85 focus-visible:ring-4 focus-visible:ring-current/40";

export default function Demo() {
  return (
    <WindowLightHero
      title="Rooms that get the morning"
      text="Eleven quiet flats above the old printing house. All of them face east, none of them has a television."
      note="Two nights or longer. Breakfast hangs on the door at eight."
      actions={
        <>
          <a href="#rooms" className={`${button} bg-[var(--ink)] text-[var(--wall)]`}>
            Find a room
          </a>
          <a href="#house" className={`${button} border border-current`}>
            See the house
          </a>
        </>
      }
    />
  );
}
