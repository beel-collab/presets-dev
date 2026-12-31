"use client";

import { type Answer, Newsletter, type Request } from "@/components/presets/newsletter";
import { rhythms, topics } from "./sample";

// Stands in for your server. Three addresses show the other answers.
async function subscribe({ email }: Request): Promise<Answer> {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (email.startsWith("offline@")) throw new Error("No connection");
  return email.startsWith("known@") ? "already" : email.startsWith("wrong@") ? "refused" : "sent";
}

export default function NewsletterBasic() {
  return (
    <Newsletter
      title="Product news, by letter"
      text="What is new, how to use it, and what went wrong on the way. Written by the people who do the work."
      note="We use your address for this letter only. Each one has a link to stop it."
      topics={topics}
      rhythms={rhythms}
      onSubscribe={subscribe}
    />
  );
}
