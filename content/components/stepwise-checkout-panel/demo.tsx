"use client";

import StepwiseCheckoutPanel from "@/components/ui/stepwise-checkout-panel";

export default function Demo() {
  return (
    <StepwiseCheckoutPanel
      currency="USD"
      taxRate={0.0875}
      products={[
        {
          id: "overshirt",
          name: "Halden Wool Overshirt",
          price: 148,
          image: "https://picsum.photos/seed/halden/160/160",
          variant: "Oat / Medium",
          quantity: 1,
        },
        {
          id: "tote",
          name: "Field Canvas Tote",
          price: 64,
          image: "https://picsum.photos/seed/canvas/160/160",
          variant: "Olive",
          quantity: 2,
        },
        {
          id: "beanie",
          name: "Ribbed Merino Beanie",
          price: 38,
          image: "https://picsum.photos/seed/beanie/160/160",
          variant: "Charcoal",
          quantity: 1,
        },
      ]}
      shippingOptions={[
        { id: "std", label: "Standard", eta: "4 to 6 business days", price: 0 },
        { id: "exp", label: "Express", eta: "Next business day", price: 18 },
      ]}
    />
  );
}
