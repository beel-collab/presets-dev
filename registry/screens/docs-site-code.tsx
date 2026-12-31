"use client";

import { useId } from "react";
import { flushSync } from "react-dom";
import { CodeBlock } from "@/components/presets/code-block";
import { type Language, languages, setLanguage, useLanguage } from "@/components/presets/docs-site-language";
import type { Sample } from "@/components/presets/docs-site-types";

/** Changes every sample on the page, and keeps the one under the pointer where it is. */
function change(language: Language, input: HTMLElement) {
  const before = input.getBoundingClientRect().top;
  flushSync(() => setLanguage(language));
  // The samples above got longer or shorter.
  scrollBy({ top: input.getBoundingClientRect().top - before, behavior: "instant" });
}

/** One sample in every language. All of them are in the page, and the switch shows one. */
export function DocsCode({ sample }: { sample: Sample }) {
  const name = useId();
  const language = useLanguage();

  return (
    <div data-sample className="relative">
      <fieldset className="absolute top-1.5 left-2 z-4 flex gap-0.5">
        <legend className="sr-only">Language of all samples</legend>
        {languages.map((one) => (
          <label
            key={one.id}
            className="relative flex h-7 cursor-pointer items-center rounded-(--radius-button) px-2 text-xs text-muted-foreground outline-ring transition-colors select-none hover:text-foreground has-checked:bg-purple-soft has-checked:font-medium has-checked:text-purple-ink has-focus-visible:outline-2 pointer-coarse:px-2.5"
          >
            <input
              type="radio"
              name={name}
              value={one.id}
              checked={language === one.id}
              onChange={(event) => change(one.id, event.currentTarget)}
              className="sr-only"
            />
            {one.name}
          </label>
        ))}
      </fieldset>
      {languages.map((one) => (
        <div key={one.id} data-language={one.id} className="transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
          {/* The switch lies over the title, which names the code for screen readers. */}
          <CodeBlock code={sample[one.id]} lang={one.lang} title={one.file} className="[&_figcaption]:static [&_figcaption>span]:invisible" />
        </div>
      ))}
    </div>
  );
}
