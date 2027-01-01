"use client";

import CopyField, { CopySwatch } from "@/components/ui/copy-field-kit";

export default function Demo() {
  return (
    <div className="mx-auto grid w-full max-w-lg gap-5 p-4 sm:p-8">
      <CopyField label="Install" prefix="$" value="npm install @tideline/maps" />
      <CopyField label="Test key" secret value="tl_test_4mQx81bZr0VnLw72" />
      <CopyField label="Invite link" value="https://tideline.example/join/harbour-team" />
      <div className="grid gap-1.5">
        <p className="text-sm font-medium">Brand colours</p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <CopySwatch name="Deep" color="#12355b" />
          <CopySwatch name="Buoy" color="#e8503a" />
          <CopySwatch name="Foam" color="#dcebf5" ink="#12355b" />
          <CopySwatch name="Lamp" color="#f6c445" ink="#3a2a00" />
        </div>
      </div>
    </div>
  );
}
