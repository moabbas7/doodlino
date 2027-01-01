import SplitBannerCta from "@/components/ui/split-banner-cta";

export default function Demo() {
  return (
    <SplitBannerCta
      eyebrow="Trusted by 12,000+ product teams"
      title="Turn customer feedback into your next release"
      description="Northwind collects requests from support, sales and in-app surveys, then ranks them by revenue impact so you always build what matters."
      primary={{ label: "Start 14-day trial", href: "#trial" }}
      secondary={{ label: "Watch 2-min tour", href: "#tour" }}
      points={["Free for 3 editors", "SOC 2 Type II", "Set up in 5 minutes"]}
      image={{ src: "https://picsum.photos/seed/roadmap/960/720", alt: "Product team reviewing a roadmap on a laptop" }}
      proof={{
        text: "4.9 rating from 2,300 reviews",
        avatars: ["https://i.pravatar.cc/80?img=5", "https://i.pravatar.cc/80?img=14", "https://i.pravatar.cc/80?img=26", "https://i.pravatar.cc/80?img=47"],
      }}
    />
  );
}
