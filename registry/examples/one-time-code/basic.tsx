"use client";

import { OneTimeCode } from "@/components/presets/one-time-code";

const wait = () => new Promise((resolve) => setTimeout(resolve, 1000));

// Stands in for your server. Every code is wrong, so you can see how that looks. A new code always works.
async function verify() {
  await wait();
  return "This code is wrong. Check it, or send a new one.";
}
async function sendNew() {
  await wait();
}

export default function OneTimeCodeBasic() {
  return <OneTimeCode email="lena@presets.example" onVerify={verify} onSendNew={sendNew} />;
}
