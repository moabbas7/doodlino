"use client";

import MoodFeedbackWidget from "@/components/ui/mood-feedback-widget";

export default function Demo() {
  return (
    <div className="flex w-full justify-center p-8">
      <MoodFeedbackWidget title="How was checkout today?" onSubmit={() => new Promise((r) => setTimeout(r, 900))} />
    </div>
  );
}
