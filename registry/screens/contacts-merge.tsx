"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { type Contact, getSameReason, newId } from "@/components/presets/contacts-state";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/presets/dialog";

const fields = [
  { key: "name", label: "Name" },
  { key: "job", label: "Job" },
  { key: "company", label: "Company" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "place", label: "Place" },
  { key: "owner", label: "Owner" },
] as const;
type Field = (typeof fields)[number]["key"];

/** Two people become one. Deals and history of both stay, and the earlier plan comes first. */
export function mergeContacts(pair: [Contact, Contact], choices: Partial<Record<Field, string>>, today: string, me: string): Contact {
  const [a, b] = pair;
  const merged = { ...a };
  // Without a choice, the longer text usually says more.
  for (const { key } of fields) merged[key] = choices[key] ?? (b[key].length > a[key].length ? b[key] : a[key]);
  const [next, other] = [a.next, b.next].filter((step) => step !== undefined).sort((one, two) => one.due.localeCompare(two.due));
  merged.next = next;
  merged.deals = [...a.deals, ...b.deals];
  merged.history = [...a.history, ...b.history].sort((one, two) => two.date.localeCompare(one.date));
  if (other) merged.history.unshift({ id: newId(), kind: "note", date: today, by: me, text: `Was also planned: ${other.text}` });
  return merged;
}

const count = (number: number, one: string, many: string) => `${number} ${number === 1 ? one : many}`;

interface ContactsMergeProps {
  /** The pair to look at. Nothing closes the dialog. */
  pair?: [Contact, Contact];
  /** How many pairs there are, this one too. */
  left: number;
  onMerge: (pair: [Contact, Contact], choices: Partial<Record<Field, string>>) => void;
  /** Without it, there is no button for it. */
  onKeepBoth?: (pair: [Contact, Contact]) => void;
  onClose: () => void;
  focusAfter: () => HTMLElement | null;
}

/** Shows two people side by side and asks only about what is different. */
export function ContactsMerge({ pair, left, onMerge, onKeepBoth, onClose, focusAfter }: ContactsMergeProps) {
  // The last pair stays inside while the dialog closes.
  const [shown, setShown] = useState(pair);
  if (pair && pair !== shown) setShown(pair);
  return (
    <Dialog open={Boolean(pair)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl" finalFocus={() => focusAfter() ?? true}>
        <DialogHeader>
          <DialogTitle>Is this the same person?</DialogTitle>
          <DialogDescription>
            {shown && `They have ${getSameReason(...shown) ?? "a lot in common"}.`}
            {left > 1 && ` ${count(left - 1, "more pair", "more pairs")} after this.`}
          </DialogDescription>
        </DialogHeader>
        {shown && <Pair key={shown.map(({ id }) => id).join()} pair={shown} onMerge={onMerge} onKeepBoth={onKeepBoth} />}
      </DialogContent>
    </Dialog>
  );
}

function Pair({ pair, onMerge, onKeepBoth }: { pair: [Contact, Contact] } & Pick<ContactsMergeProps, "onMerge" | "onKeepBoth">) {
  const [a, b] = pair;
  const different = fields.filter(({ key }) => a[key] && b[key] && a[key] !== b[key]);
  const [choices, setChoices] = useState<Partial<Record<Field, string>>>(() => Object.fromEntries(different.map(({ key }) => [key, b[key].length > a[key].length ? b[key] : a[key]])));
  const faces = useRef<HTMLDivElement>(null);
  const isBusy = useRef(false);
  const entries = a.history.length + b.history.length;
  const deals = a.deals.length + b.deals.length;

  /** The two slide into one, and then they are one. */
  async function merge() {
    if (isBusy.current) return;
    isBusy.current = true;
    const boxes = [...(faces.current?.children ?? [])] as HTMLElement[];
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches && boxes.length === 2) {
      const distance = (boxes[1].getBoundingClientRect().left - boxes[0].getBoundingClientRect().left) / 2;
      const moves = boxes.map((box, index) =>
        box.animate({ transform: ["none", `translateX(${index ? -distance : distance}px)`], opacity: [1, index ? 0 : 1] }, { duration: 260, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "forwards" }),
      );
      await Promise.allSettled(moves.map(({ finished }) => finished));
    }
    onMerge(pair, choices);
  }

  return (
    <div className="transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
      <div ref={faces} className="grid grid-cols-2 gap-2 sm:gap-3">
        {pair.map((contact) => (
          <div key={contact.id} className="flex min-w-0 flex-col items-center gap-2 pb-4 text-center">
            <Avatar name={contact.name} size="lg" aria-hidden="true" />
            <div className="w-full min-w-0 text-sm">
              <p className="truncate font-medium">{contact.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {count(contact.history.length, "entry", "entries")}, {count(contact.deals.length, "deal", "deals")}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {different.map(({ key, label }) => (
          <RadioGroup key={key} aria-label={`${label} to keep`} value={choices[key]} onValueChange={(value) => setChoices({ ...choices, [key]: value as string })}>
            <p aria-hidden="true" className="mb-1 text-xs text-muted-foreground">
              {label}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {[a[key], b[key]].map((value) => (
                <label
                  key={value}
                  className="flex min-h-9 min-w-0 cursor-pointer items-center gap-2 rounded-(--radius-button) border px-3 py-2 text-sm text-muted-foreground transition-colors outline-ring hover:bg-accent has-data-checked:border-foreground has-data-checked:bg-muted has-data-checked:font-medium has-data-checked:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-1"
                >
                  <Radio.Root value={value} className="sr-only" />
                  <span className="min-w-0 wrap-anywhere">{value}</span>
                </label>
              ))}
            </div>
          </RadioGroup>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        All {count(entries, "entry", "entries")}
        {deals > 0 && ` and ${count(deals, "deal", "deals")}`} stay.
      </p>
      <DialogFooter className="mt-6">
        {onKeepBoth && (
          <Button variant="secondary" onClick={() => onKeepBoth(pair)}>
            Keep both
          </Button>
        )}
        <Button onClick={merge}>Merge</Button>
      </DialogFooter>
    </div>
  );
}
