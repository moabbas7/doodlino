"use client";

import LiftOffPrompt from "@/components/ui/lift-off-prompt";

const answers = [
  "Yes. Keep the pot on the stairs for a week first, so it gets used to the wind, then put it out for good after the last cold night.",
  "Cut it just above the second leaf from the ground. It looks brave now and bushy in May.",
  "Rain water, room warm, from below. Pour away what is left in the saucer after half an hour.",
];

export default function Demo() {
  return (
    <div className="flex h-screen min-h-[520px] w-full flex-col items-center px-5 pb-8 pt-12">
      <LiftOffPrompt
        title="Ask the head gardener"
        className="min-h-0 flex-1"
        hints={["Can the lemon tree stay outside in April?", "Where do I cut a tall basil plant?", "How do I water an orchid without drowning it?"]}
        onSend={(text) =>
          new Promise((done) => {
            const about = /basil|cut/i.test(text) ? 1 : /water|orchid/i.test(text) ? 2 : /lemon|outside/i.test(text) ? 0 : text.length % 3;
            setTimeout(() => done(answers[about]), 1300);
          })
        }
      />
    </div>
  );
}
