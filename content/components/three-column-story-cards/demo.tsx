import ThreeColumnStoryCards from "@/components/ui/three-column-story-cards";

export default function Demo() {
  return (
    <ThreeColumnStoryCards
      eyebrow="Field Notes Journal"
      title="Stories from the trail"
      subtitle="Gear tests, route guides and the people who keep the backcountry wild."
      viewAll={{ label: "Read the journal", href: "#journal" }}
      posts={[
        {
          title: "Seven days on the High Sierra loop with a 9 kg base weight",
          excerpt: "Every item we carried, what we would leave behind next time and the one luxury we refuse to give up.",
          image: "https://picsum.photos/seed/sierra/800/500",
          date: "2026-12-04",
          author: { name: "Jonah Whitfield", avatar: "https://i.pravatar.cc/80?img=15" },
          href: "#high-sierra",
          tag: "Trip report",
          readTime: "11 min read",
        },
        {
          title: "Rain shells tested: 6 jackets, 40 hours of downpour",
          excerpt: "We soaked, scrambled and slept in them. Only two kept us dry past the third day.",
          image: "https://picsum.photos/seed/rainforest/800/500",
          date: "2026-11-21",
          author: { name: "Aiko Tanaka", avatar: "https://i.pravatar.cc/80?img=44" },
          href: "#rain-shells",
          tag: "Gear test",
          readTime: "9 min read",
        },
        {
          title: "Meet the volunteers rebuilding 120 km of washed-out trail",
          excerpt: "After last spring's floods, a crew of retirees and students picked up shovels. This is their season.",
          image: "https://picsum.photos/seed/trailcrew/800/500",
          date: "2026-11-09",
          author: { name: "Rosa Delgado", avatar: "https://i.pravatar.cc/80?img=29" },
          href: "#trail-crew",
          tag: "People",
          readTime: "7 min read",
        },
      ]}
    />
  );
}
