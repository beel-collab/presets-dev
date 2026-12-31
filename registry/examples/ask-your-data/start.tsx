"use client";

import { AskYourData } from "@/components/presets/ask-your-data";
import { ask, suggestions } from "./sample";

export default function AskYourDataStart() {
  return <AskYourData ask={ask} about="your product" suggestions={suggestions} className="max-w-2xl" />;
}
