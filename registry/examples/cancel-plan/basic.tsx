"use client";

import { CancelPlan, type PlanToCancel } from "@/components/presets/cancel-plan";

// Sample content: client galleries for photographers.
const plan: PlanToCancel = {
  name: "Studio",
  price: 2400,
  period: "month",
  paidUntil: "2027-01-09",
  deletedOn: "2027-04-09",
  pausedUntil: "2027-04-09",
  copyHref: `data:text/plain;charset=utf-8,${encodeURIComponent("Here is a copy of everything.")}`,
  inPause: "Your 3 galleries stay online, but you cannot add photos.",
  afterEnd: "Your 3 galleries go offline. You can still sign in, download, and start again.",
  deletes: "2,140 photos",
};

// Stands in for your server. It takes a moment and always works.
const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

export default function CancelPlanBasic() {
  return <CancelPlan backHref="#billing" plan={plan} onStop={wait} onStartAgain={wait} onReason={wait} />;
}
