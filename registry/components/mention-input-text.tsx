import type { ComponentProps } from "react";
import { type Mention, type MentionValue, splitMentions } from "@/components/presets/mention-input-value";
import { cn } from "@/lib/utils";

/** The color of each sign. Others look like #. */
const tones: Record<string, string> = {
  "@": "bg-chosen text-chosen-ink",
  "#": "bg-purple-soft text-purple-ink",
  "/": "bg-teal-soft text-teal-ink",
};
export const toneOf = (sign: string) => tones[sign] ?? tones["#"];

export interface MentionTextProps extends Omit<ComponentProps<"p">, "children"> {
  /** What you saved from the box. */
  value: MentionValue;
  /** The page of a person or thing. Return nothing for a name without a page. */
  href?: (mention: Mention) => string | undefined;
  /** The id of the person who reads it. Their own name stands out. */
  me?: string;
}

/** Shows a saved text with its names. It is always plain text, never HTML. */
export function MentionText({ value, href, me, className, ...props }: MentionTextProps) {
  return (
    <p data-slot="mention-text" dir="auto" className={cn("wrap-anywhere whitespace-pre-wrap", className)} {...props}>
      {splitMentions(value).map((part, index) => {
        if (typeof part === "string") return part;
        const look = cn(
          "rounded-sm box-decoration-clone px-1 py-px font-medium",
          toneOf(part.sign),
          me !== undefined && part.sign === "@" && part.id === me && "bg-yellow-soft font-semibold text-yellow-ink",
        );
        const words = part.sign + part.name;
        const address = href?.(part);
        return address ? (
          <a key={index} href={address} className={cn(look, "underline-offset-2 outline-ring hover:underline focus-visible:outline-2 focus-visible:outline-offset-1")}>
            {words}
          </a>
        ) : (
          <span key={index} data-mention={part.id} className={look}>
            {words}
          </span>
        );
      })}
    </p>
  );
}
