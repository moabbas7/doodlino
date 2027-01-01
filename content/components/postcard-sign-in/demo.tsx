"use client";

import PostcardSignIn from "@/components/ui/postcard-sign-in";

export default function Demo() {
  return (
    <div className="grid min-h-[600px] w-full place-items-center bg-[#dfe6ef] p-4 sm:p-8 dark:bg-[#151a24]">
      <PostcardSignIn
        photo={{ src: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1100&q=80&auto=format&fit=crop", alt: "Colourful houses on a cliff above the sea" }}
        greeting="Ciao from Manarola"
        place="Cinque Terre, Italy"
        onSubmit={async ({ password }) => {
          await new Promise((r) => setTimeout(r, 900));
          if (password === "wrongpassword") throw new Error("Email and password do not match.");
        }}
      />
    </div>
  );
}
