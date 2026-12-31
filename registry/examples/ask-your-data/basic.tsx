"use client";

import { AskYourData } from "@/components/presets/ask-your-data";
import { ask, first } from "./sample";

export default function AskYourDataBasic() {
  return <AskYourData ask={ask} about="your product" defaultAnswers={[first]} className="max-w-4xl" />;
}
