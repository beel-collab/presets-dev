"use client";

import { Contact } from "@/components/presets/contact";

// Stands in for your server. It takes a moment and always works.
const send = () => new Promise<void>((resolve) => setTimeout(resolve, 1000));

export default function ContactBasic() {
  return <Contact onSend={send} text="Questions about plans, security or moving your data? We reply within one working day." email="hello@example.com" color="teal" />;
}
