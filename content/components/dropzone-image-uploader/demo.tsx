"use client";

import DropzoneImageUploader from "@/components/ui/dropzone-image-uploader";

export default function Demo() {
  return (
    <div className="flex w-full justify-center p-4">
      <DropzoneImageUploader
        title="Listing photos"
        hint="Add up to 6 photos of your apartment. JPG or PNG, 5 MB max each."
        initialImages={[
          { name: "living-room-wide.jpg", size: 2_412_000, url: "https://picsum.photos/seed/loftroom/96/96" },
          { name: "kitchen-island.jpg", size: 1_865_000, url: "https://picsum.photos/seed/kitchenisle/96/96" },
          { name: "balcony-sunset.jpg", size: 3_104_000, url: "https://picsum.photos/seed/balconyview/96/96" },
        ]}
      />
    </div>
  );
}
