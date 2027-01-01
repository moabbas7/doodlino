"use client";

import SplitPanelSignIn from "@/components/ui/split-panel-sign-in";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function Demo() {
  return (
    <SplitPanelSignIn
      brand="Lumen"
      heading="Welcome back"
      subheading="Sign in to pick up where your team left off."
      onSubmit={async ({ password }) => {
        await wait(1200);
        if (password !== "northstar42") throw new Error("Email or password is incorrect. Try northstar42 for this demo.");
      }}
      onSocial={async () => {
        await wait(900);
      }}
      quote={{
        text: "We moved our whole roadmap here in an afternoon. Planning reviews went from two hours to twenty minutes.",
        name: "Amara Osei",
        role: "Head of Product, Fernway",
        avatar: "https://i.pravatar.cc/96?img=45",
      }}
      image="https://picsum.photos/seed/lumen-sky/1200/1600"
    />
  );
}
