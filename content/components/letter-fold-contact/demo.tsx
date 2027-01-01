"use client";

import LetterFoldContact from "@/components/ui/letter-fold-contact";

export default function Demo() {
  return (
    <div className="grid min-h-[680px] w-full place-items-center overflow-hidden px-5 py-12 sm:px-10">
      <LetterFoldContact
        title="Write to the island"
        text="The mail boat comes on Tuesdays and Fridays. Somebody here reads every letter and answers it."
        details={[
          { label: "By post", value: "Skerry House, 2 Pier Road, Inchmoor" },
          { label: "By phone", value: "+44 1632 960 142, mornings" },
          { label: "In person", value: "Ring the bell at the blue door" },
        ]}
        onSend={() => new Promise((done) => setTimeout(done, 700))}
        thanks={{ title: "It is on the boat", text: "You will hear from us within three days, sooner when the sea is calm." }}
      />
    </div>
  );
}
