import ReleaseNotesCollapsible from "@/components/ui/release-notes-collapsible";

export default function Demo() {
  return (
    <div className="flex w-full justify-center px-4 py-10">
      <ReleaseNotesCollapsible visibleCount={2} />
    </div>
  );
}
