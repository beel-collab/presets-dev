"use client";

import { type ReactNode, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { TranslateText, type TranslateTextProps } from "@/components/presets/translate-text";
import { question, questionInEnglish, thanks, translate } from "./sample";

const languages = ["en", "de", "es", "ar"];
const ends = [
  { value: "works", label: "It works" },
  { value: "fails", label: "It fails" },
];

export default function TranslateTextBasic() {
  const [end, setEnd] = useState("works");
  const answer: TranslateTextProps["translate"] = async (request) => {
    const text = await translate(request);
    if (end === "fails") throw new Error("No connection");
    return text;
  };

  return (
    <div className="grid w-full max-w-2xl justify-items-center gap-5">
      <ul className="w-full divide-y rounded-2xl border border-transparent bg-card shadow-(--shadow-box)">
        <Message name="Rita Campos" about="Lumen Labs" time="9:14 AM">
          <TranslateText text={question} from="pt" to="en" translation={questionInEnglish} languages={languages} translate={answer} />
        </Message>
        <Message name="Julie Laurent" about="Shaw Health" time="8:40 AM">
          <TranslateText text={thanks} from="fr" to="en" languages={languages} translate={answer} />
        </Message>
      </ul>
      <SegmentedControl aria-label="What happens when you translate" options={ends} value={end} onValueChange={setEnd} />
    </div>
  );
}

function Message({ name, about, time, children }: { name: string; about: string; time: string; children: ReactNode }) {
  return (
    <li className="flex gap-3.5 p-4 sm:p-5">
      <Avatar name={name} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
          <p className="min-w-0">
            <span className="font-semibold">{name}</span> <span className="block text-muted-foreground">{about}</span>
          </p>
          <time className="shrink-0 text-xs text-muted-foreground">{time}</time>
        </div>
        {children}
      </div>
    </li>
  );
}
