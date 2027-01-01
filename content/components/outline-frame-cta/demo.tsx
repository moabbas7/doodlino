import OutlineFrameCta from "@/components/ui/outline-frame-cta";

export default function Demo() {
  return (
    <div className="w-full">
      <OutlineFrameCta
        eyebrow="Free for 14 days"
        title="Plan less. Ship more."
        description="Bring your roadmap, docs and sprints into one calm workspace. Set up takes about four minutes."
        primary={{ label: "Start free trial", href: "#start" }}
        secondary={{ label: "Book a demo", href: "#demo" }}
      />
    </div>
  );
}
