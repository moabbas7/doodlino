import SideImageBlogList from "@/components/ui/side-image-blog-list";

const img = (s: string) => `https://picsum.photos/seed/dd-blog-${s}/900/600`;

export default function Demo() {
  return (
    <div className="w-full">
      <SideImageBlogList
        intro="Notes on design, engineering and running a small product team."
        posts={[
          { title: "How we cut our page load time in half", excerpt: "Three changes to images, fonts and data fetching that took our home page from 3.1 to 1.4 seconds.", image: img("speed"), imageAlt: "A long exposure of a road at night", date: "2026-12-10", author: "Daniel Okafor", tag: "Engineering", href: "#post-1" },
          { title: "Designing empty states people actually read", excerpt: "An empty screen is the first thing many people see. Here's the checklist we use for every one.", image: img("empty"), imageAlt: "A quiet empty room with a window", date: "2026-11-28", author: "Sofia Marín", tag: "Design", href: "#post-2" },
          { title: "What 200 customer calls taught us about pricing", excerpt: "We almost raised prices for everyone. The calls pointed to a simpler plan instead.", image: img("calls"), imageAlt: "Two people talking at a table", date: "2026-11-14", author: "Maya Lindqvist", tag: "Company", href: "#post-3" },
        ]}
      />
    </div>
  );
}
