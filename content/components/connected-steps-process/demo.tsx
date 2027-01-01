"use client";

import { CalendarCheck, ClipboardList, Stethoscope, Video } from "lucide-react";
import ConnectedStepsProcess from "@/components/ui/connected-steps-process";

export default function Demo() {
  return (
    <ConnectedStepsProcess
      eyebrow="Getting care with Northwell Clinic"
      title="See a doctor today, without the waiting room"
      subtitle="Most patients go from booking to prescription in under 40 minutes. Here is how a visit works."
      steps={[
        {
          title: "Tell us what's wrong",
          description: "Answer a 2-minute symptom check so your clinician has the full picture before you meet.",
          icon: ClipboardList,
        },
        {
          title: "Pick a time slot",
          description: "Choose a same-day slot from 312 licensed doctors. Most appointments open within the hour.",
          icon: CalendarCheck,
        },
        {
          title: "Join the video visit",
          description: "Meet from your phone or laptop. No app to install, and your visit notes are saved for you.",
          icon: Video,
        },
        {
          title: "Get your treatment",
          description: "Prescriptions go straight to your pharmacy, with a follow-up message 48 hours later.",
          icon: Stethoscope,
        },
      ]}
    />
  );
}
