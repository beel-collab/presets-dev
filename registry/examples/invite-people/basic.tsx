"use client";

import { type Invite, InvitePeople } from "@/components/presets/invite-people";

// Sample content: a studio with seven people.
const here = ["lena@presets.example", "owen@presets.example", "paige@presets.example", "sam@presets.example", "ines@presets.example", "noah@presets.example", "jonas@weberprint.example"];
const waiting: Invite[] = [
  { email: "mira.solberg@presets.example", role: "Member", sent: "2026-12-19" },
  { email: "tom@weberprint.example", role: "Guest", sent: "2026-12-04" },
];

// Stands in for your server. It takes a moment, and reaches everybody.
async function send() {
  await new Promise((resolve) => setTimeout(resolve, 900));
  return [];
}
const takeBack = () => new Promise((resolve) => setTimeout(resolve, 600));

export default function InvitePeopleBasic() {
  return <InvitePeople here={here} waiting={waiting} seats={15} onSend={send} onTakeBack={takeBack} seatsHref="#seats" />;
}
