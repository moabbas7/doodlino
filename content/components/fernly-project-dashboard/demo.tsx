"use client";

import FernlyDashboard from "@/components/ui/fernly-project-dashboard";

const settings = {
  accent: "#1d7347",
  workspaceName: "Fernly",
  userName: "Noah Castell",
};

/** Opens light and keeps its own theme: the moon button in its top bar switches it, independent of the site's theme. */
export default function Demo(props: Partial<typeof settings> = {}) {
  const s = { ...settings, ...props };
  return (
    <div className="min-h-screen w-full">
      <FernlyDashboard accent={s.accent} workspaceName={s.workspaceName} userName={s.userName} />
    </div>
  );
}
