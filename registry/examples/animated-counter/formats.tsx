"use client";

import { useState } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { Button } from "@/components/presets/button";

const values = [998.4, 12_480.75, 1_204_310, -63.5];

export default function AnimatedCounterFormats() {
  const [at, setAt] = useState(0);
  const value = values[at];
  const rows = [
    { name: "English", locale: "en-US" },
    { name: "German, euros", locale: "de-DE", format: { style: "currency", currency: "EUR" } },
    { name: "Hindi", locale: "hi-IN" },
    { name: "Arabic", locale: "ar-EG" },
    { name: "Short", locale: "en-US", format: { notation: "compact", maximumFractionDigits: 1 } },
  ] satisfies { name: string; locale: string; format?: Intl.NumberFormatOptions }[];

  return (
    <div className="grid w-full max-w-sm gap-5">
      <dl className="divide-y">
        {rows.map(({ name, locale, format }) => (
          <div key={name} className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="text-sm text-muted-foreground">{name}</dt>
            <dd lang={locale}>
              <AnimatedCounter value={value} locale={locale} format={format} />
            </dd>
          </div>
        ))}
      </dl>
      <Button size="sm" variant="secondary" className="justify-self-center" onClick={() => setAt((at + 1) % values.length)}>
        Next number
      </Button>
    </div>
  );
}
