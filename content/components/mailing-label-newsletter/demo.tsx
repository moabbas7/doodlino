"use client";

import MailingLabelNewsletter from "@/components/ui/mailing-label-newsletter";

function Cover() {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="500" fill="#ff7a45" />
      <circle cx="272" cy="244" r="92" fill="#ffd166" />
      <path d="M0 300C70 250 130 270 190 300S330 340 400 280V500H0Z" fill="#1f4e5f" />
      <path d="M0 352C90 312 150 352 230 356S340 340 400 344V500H0Z" fill="#143642" />
      <path d="M96 304 118 196 140 304ZM112 196h12l-2-22h-8Z" fill="#fff6e6" />
      <path d="M100 284h36M104 262h28M108 240h20" stroke="#ff7a45" strokeWidth="7" />
      <text x="26" y="86" fontSize="86" fontWeight="800" letterSpacing="-5" fill="#fff6e6">Shoreline</text>
      <text x="30" y="122" fontSize="19" fontWeight="600" fill="#fff6e6">People who live beside the sea</text>
    </svg>
  );
}

export default function Demo() {
  return (
    <div className="grid min-h-[620px] w-full place-items-center overflow-hidden px-6 py-14 sm:px-12">
      <MailingLabelNewsletter
        title="The next issue has no name on it yet"
        text="Twelve letters a year from lighthouse keepers, ferry crews and one retired diver."
        cover={<Cover />}
        issue="Issue 42, posted on 1 April"
        postmark={["FALMOUTH", "1 APRIL"]}
        thanks="Stamped. Issue 42 is yours, and it leaves the harbour on 1 April."
        onSubscribe={() => new Promise((done) => setTimeout(done, 600))}
      />
    </div>
  );
}
