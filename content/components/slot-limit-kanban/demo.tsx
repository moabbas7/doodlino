"use client";

import SlotLimitKanban from "@/components/ui/slot-limit-kanban";

const ada = { name: "Ada", photo: "https://i.pravatar.cc/80?img=47" };
const bram = { name: "Bram", photo: "https://i.pravatar.cc/80?img=12" };
const iris = { name: "Iris", photo: "https://i.pravatar.cc/80?img=32" };

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-8">
      <h2 className="text-3xl font-semibold tracking-tight">Pottery orders</h2>
      <p className="mb-7 mt-2 text-muted-foreground">Two wheels, one kiln with room for three. The board will not let you forget it.</p>
      <SlotLimitKanban
        label="Pottery orders"
        columns={[
          { id: "next", title: "Waiting" },
          { id: "wheel", title: "On the wheel", limit: 2 },
          { id: "kiln", title: "In the kiln", limit: 3 },
          { id: "done", title: "Ready to send" },
        ]}
        defaultCards={[
          { id: "a", column: "next", title: "Twelve espresso cups for Café Lumo", note: "Due 14 March", who: ada },
          { id: "b", column: "next", title: "Tall vase, matt white", note: "Due 20 March", who: iris },
          { id: "c", column: "next", title: "Name plates for a farm shop", note: "Due 2 April", who: bram },
          { id: "d", column: "wheel", title: "Serving bowl, 34 cm", note: "Second try", who: bram },
          { id: "e", column: "kiln", title: "Six blue breakfast plates", note: "Out on Friday", who: ada },
          { id: "f", column: "kiln", title: "Butter dish with a lid", note: "Out on Friday", who: iris },
          { id: "g", column: "kiln", title: "Test tiles, green glaze", note: "Out on Friday", who: bram },
          { id: "h", column: "done", title: "Teapot for Mrs Okafor", note: "Wrapped", who: iris },
        ]}
      />
    </div>
  );
}
