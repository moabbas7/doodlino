import SlidingDigitCountdown from "@/components/ui/sliding-digit-countdown";

export default function Demo() {
  return (
    <div className="flex w-full justify-center">
      <SlidingDigitCountdown
        target="2027-03-01T09:00:00-05:00"
        timeZone="America/New_York"
        eyebrow="Launch week"
        title="Fernway 5.0 goes live in"
      />
    </div>
  );
}
