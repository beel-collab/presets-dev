"use client";

import { type DragEvent, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { ChipGroup } from "@/components/presets/chip-group";
import { DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/presets/dialog";
import type { Environment, Values } from "@/components/presets/env-variables-editor";
import { type EnvFile, readEnvFile } from "@/components/presets/env-variables-file";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

interface PasteDialogProps {
  environments: Environment[];
  /** The text it starts with, when people pasted on the page itself. */
  first: string;
  /** The values as they are in the list now. */
  valuesOf: (name: string) => Values | undefined;
  onUse: (found: EnvFile["found"], environmentIds: string[]) => void;
  finalFocus: () => HTMLElement | true;
}

export function PasteDialog({ environments, first, valuesOf, onUse, finalFocus }: PasteDialogProps) {
  const [text, setText] = useState(first);
  const [chosen, setChosen] = useState(environments.slice(0, 1).map(({ id }) => id));
  const [over, setOver] = useState(false);
  const { found, problems } = readEnvFile(text);
  const news = found.map((one) => {
    const now = valuesOf(one.name);
    const word = !now ? "New" : chosen.every((id) => now[id] === one.value) ? "Same" : chosen.some((id) => now[id] !== undefined) ? "Changes" : "Adds a value";
    return { ...one, word };
  });
  const useful = news.filter(({ word }) => word !== "Same");

  async function drop(event: DragEvent) {
    setOver(false);
    const file = event.dataTransfer.files[0];
    if (!file) return;
    event.preventDefault();
    if (file.size < 1_000_000) setText(await file.text());
  }

  return (
    <DialogContent finalFocus={finalFocus} className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>Paste a .env file</DialogTitle>
        <DialogDescription>Paste all of it, or drop the file here. Nothing is saved before you review it.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-5 sm:grid-cols-2">
        <Textarea
          aria-label="Text of the .env file"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onDragOver={(event) => {
            event.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={drop}
          placeholder={"# Mail\nMAIL_HOST=mail.example\nMAIL_SENDER=\"Presets <hello@presets.example>\""}
          autoComplete="off"
          spellCheck={false}
          className={cn("field-sizing-fixed h-40 resize-none font-mono leading-5 whitespace-pre sm:h-64 sm:text-xs sm:leading-5", over && "border-foreground bg-accent")}
        />
        <div className="flex min-h-24 min-w-0 flex-col sm:h-64">
          {found.length === 0 && problems.length === 0 ? (
            <p className="m-auto max-w-48 text-center text-sm text-pretty text-muted-foreground">What we find in it shows here.</p>
          ) : (
            <>
              <p role="status" className="text-sm font-semibold tabular-nums">
                {found.length} {found.length === 1 ? "variable" : "variables"}
                {problems.length > 0 && <span className="font-normal text-muted-foreground">{`, look at ${problems.length} ${problems.length === 1 ? "line" : "lines"}`}</span>}
              </p>
              <div tabIndex={0} role="group" aria-label="What is in the file" className="mt-2 min-h-0 flex-1 overflow-y-auto text-xs outline-ring focus-visible:outline-2">
                {problems.length > 0 && (
                  <ul className="mb-2 flex flex-col gap-1 rounded-md bg-yellow-soft p-3 text-yellow-ink">
                    {problems.map(({ line, text: problem }) => (
                      <li key={line} className="text-pretty">
                        <span className="font-medium tabular-nums">Line {line}.</span> {problem}
                      </li>
                    ))}
                  </ul>
                )}
                <ul className="divide-y">
                  {news.map(({ name, word }) => (
                    <li key={name} className={cn("flex items-center justify-between gap-3 py-2 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0", word === "Same" && "text-muted-foreground")}>
                      <span title={name} className="truncate font-mono">
                        {name}
                      </span>
                      <Badge variant={word === "New" ? "green" : word === "Same" ? "secondary" : "blue"}>{word}</Badge>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-2.5">
        <p id="env-use-in" className="text-sm font-medium">
          Use it in
        </p>
        <ChipGroup aria-labelledby="env-use-in" options={environments.map(({ id, name }) => ({ value: id, label: name }))} value={chosen} onValueChange={setChosen} />
      </div>
      <DialogFooter>
        <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
        <Button disabled={useful.length === 0 || chosen.length === 0} onClick={() => onUse(useful, chosen)}>
          {useful.length ? `Use ${useful.length} ${useful.length === 1 ? "variable" : "variables"}` : found.length ? "Nothing new" : "Use"}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
