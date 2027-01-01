"use client";

import OverlapCallBooker from "@/components/ui/overlap-call-booker";

export default function Demo() {
  return (
    <div className="grid min-h-[620px] w-full place-items-center px-4 py-10">
      <OverlapCallBooker
        you={{ name: "You", place: "Lisbon", timeZone: "Europe/Lisbon", photo: "https://i.pravatar.cc/120?img=5", works: [9, 18] }}
        them={{ name: "Ravi", place: "Bengaluru", timeZone: "Asia/Kolkata", photo: "https://i.pravatar.cc/120?img=53", works: [10, 19] }}
        days={["2027-03-15", "2027-03-16", "2027-03-17", "2027-03-18", "2027-03-19"]}
        onBook={() => new Promise((done) => setTimeout(done, 700))}
      />
    </div>
  );
}
