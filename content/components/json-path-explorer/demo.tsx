"use client";

import JsonPathExplorer from "@/components/ui/json-path-explorer";

const order = {
  id: "ord_80412",
  placed: "2027-02-03T09:14:00Z",
  paid: true,
  customer: { name: "Lena Fischer", country: "DE", "loyalty-level": 3, note: null },
  items: [
    { sku: "MUG-BLUE", name: "Stoneware mug", count: 2, price: 18.5 },
    { sku: "TEA-OOLONG", name: "Oolong, 100 g", count: 1, price: 12.9, gift: true },
  ],
  delivery: {
    carrier: "Bike courier",
    window: ["17:00", "19:00"],
    address: { street: "Lindenweg 4", city: "Leipzig", zip: "04109" },
  },
  total: 49.9,
};

export default function Demo() {
  return (
    <div className="flex min-h-[600px] w-full items-start justify-center p-5 sm:p-10">
      <JsonPathExplorer data={order} root="order" />
    </div>
  );
}
