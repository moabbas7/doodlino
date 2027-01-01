"use client";

import KeyboardFolderExplorer from "@/components/ui/keyboard-folder-explorer";

export default function Demo() {
  return (
    <div className="flex w-full justify-center p-4">
      <KeyboardFolderExplorer rootLabel="northwind-storefront" />
    </div>
  );
}
