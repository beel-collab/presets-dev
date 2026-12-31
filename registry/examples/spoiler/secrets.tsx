"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Detail, DetailsList } from "@/components/presets/details-list";
import { Spoiler } from "@/components/presets/spoiler";

const secrets = [
  { label: "API key", value: "test-key-7f3k92", show: "Show the API key" },
  { label: "Webhook secret", value: "hook-4q8m-52", show: "Show the webhook secret" },
  { label: "Recovery code", value: "4417-0926", show: "Show the recovery code" },
];

export default function SpoilerSecrets() {
  const [shown, setShown] = useState<string[]>([]);
  const isAll = shown.length === secrets.length;

  return (
    <div className="grid w-full max-w-sm gap-5">
      <DetailsList>
        {secrets.map(({ label, value, show }) => (
          <Detail key={label} label={label}>
            <Spoiler className="py-1" label={show} open={shown.includes(label)} onOpenChange={() => setShown([...shown, label])}>
              {value}
            </Spoiler>
          </Detail>
        ))}
      </DetailsList>
      <Button variant="secondary" className="justify-self-start" onClick={() => setShown(isAll ? [] : secrets.map(({ label }) => label))}>
        {isAll ? "Hide all" : "Show all"}
      </Button>
    </div>
  );
}
