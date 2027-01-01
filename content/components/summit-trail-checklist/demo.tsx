"use client";

import SummitTrailChecklist from "@/components/ui/summit-trail-checklist";

const tasks = [
  { id: "shop", title: "Name your shop", text: "It goes on receipts and on the parcel label. You can change it later.", action: "Save the name" },
  { id: "product", title: "Add your first product", text: "A photo, a price and one honest sentence are enough to begin with.", action: "Add a product" },
  { id: "post", title: "Choose how you post", text: "Pick the carriers near you. We print the label with the right price.", action: "Choose carriers" },
  { id: "bank", title: "Say where the money goes", text: "Sales are paid out every Friday to the account you name here.", action: "Add an account" },
  { id: "open", title: "Open the doors", text: "Your shop gets its own address, and the first customers can come in.", action: "Open the shop" },
];

export default function Demo() {
  return (
    <div className="flex w-full items-center justify-center p-4 sm:p-8">
      <SummitTrailChecklist title="Five steps to your open shop" tasks={tasks} defaultDone={["shop", "product"]} finish="The shop is open. Enjoy the view." />
    </div>
  );
}
