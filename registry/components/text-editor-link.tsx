"use client";

import { type RefObject, useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { Field, FieldError, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { Popover, PopoverContent } from "@/components/presets/popover";
import { safeUrl } from "@/components/presets/text-editor-markdown";

export interface TextEditorLinkProps {
  /** The words the link is for. Undefined closes it. */
  range?: Range;
  /** The address it has now. */
  link?: string;
  /** Called with the address, with null to remove the link, or with nothing when people change their mind. */
  onDone: (address?: string | null) => void;
  editor: RefObject<HTMLElement | null>;
}

/** Asks for the address of a link, next to the words. */
export function TextEditorLink({ range, link, onDone, editor }: TextEditorLinkProps) {
  // The field takes the focus, and with it the selection. This keeps the chosen words marked.
  useEffect(() => {
    if (!range || typeof Highlight === "undefined") return;
    CSS.highlights.set("text-editor", new Highlight(range));
    return () => void CSS.highlights.delete("text-editor");
  }, [range]);

  const anchor = range && {
    getBoundingClientRect: () => (range.collapsed ? (range.getClientRects()[0] ?? range.startContainer.parentElement?.getBoundingClientRect()) : range.getBoundingClientRect()) ?? new DOMRect(),
  };

  return (
    <Popover open={range !== undefined} onOpenChange={(open) => !open && onDone()}>
      <style href="text-editor" precedence="default">
        {"::highlight(text-editor) { background-color: Highlight; color: HighlightText }"}
      </style>
      <PopoverContent align="start" anchor={anchor} className="w-80 p-3" finalFocus={editor} aria-label={link === undefined ? "Add a link" : "Change the link"}>
        <LinkForm link={link} onDone={onDone} />
      </PopoverContent>
    </Popover>
  );
}

function LinkForm({ link, onDone }: Pick<TextEditorLinkProps, "link" | "onDone">) {
  const [address, setAddress] = useState(link ?? "");
  const [failed, setFailed] = useState(false);
  const url = safeUrl(address);

  return (
    <form
      noValidate
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        // The editor can be in a form of its own. That one should not be sent.
        event.stopPropagation();
        if (url) onDone(url);
        else setFailed(true);
      }}
    >
      <Field invalid={failed}>
        <FieldLabel>Link to</FieldLabel>
        <Input
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="example.com/prices"
          value={address}
          onChange={(event) => {
            setAddress(event.target.value);
            setFailed(false);
          }}
        />
        <FieldError match={failed}>Write a web address, such as example.com, or an email address.</FieldError>
      </Field>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm">
          {link === undefined ? "Add link" : "Save"}
        </Button>
        {link !== undefined && (
          <>
            <a href={safeUrl(link)} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "secondary", size: "sm" })}>
              Open
              <span className="sr-only"> in a new tab</span>
            </a>
            <Button variant="ghost" size="sm" className="ms-auto" onClick={() => onDone(null)}>
              Remove link
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
