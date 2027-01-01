"use client";

import DropzoneUpload from "@/components/ui/dropzone-upload";

export default function Demo() {
  return (
    <div className="w-full px-4">
      <DropzoneUpload className="mx-auto" maxSizeMb={25} />
    </div>
  );
}
