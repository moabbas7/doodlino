"use client";

import NewsletterColumnFooter from "@/components/ui/newsletter-column-footer";

export default function Demo() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">Ready when you are</p>
        <h1 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">
          Plan the quarter in an afternoon.
        </h1>
        <p className="mt-3 max-w-md text-muted-foreground">Scroll down to the footer, then try the newsletter signup.</p>
      </main>
      <NewsletterColumnFooter />
    </div>
  );
}
