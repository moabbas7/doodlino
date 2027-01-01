import { Doodlino, type Pose } from "@/components/doodlino/Doodlino";

/** Empty results always offer a next step: pass the buttons as children. */
export function EmptyState({ title, text, pose = "none", children }: { title: string; text?: string; pose?: Pose; children?: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-14 text-center">
      <Doodlino pose={pose} size={132} />
      <h2 className="type-head mt-4 text-2xl">{title}</h2>
      {text && <p className="mt-2 text-soft">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
