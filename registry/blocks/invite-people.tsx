"use client";

import { type ClipboardEvent, type FormEvent, useLayoutEffect, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { Card } from "@/components/presets/card";
import { ConfirmButton } from "@/components/presets/confirm-button";
import { Field, FieldLabel } from "@/components/presets/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { TagInput } from "@/components/presets/tag-input";
import { UsageMeter } from "@/components/presets/usage-meter";
import { cn } from "@/lib/utils";

const roles = {
  Admin: "Can manage people and billing.",
  Member: "Can see and change all work.",
  Guest: "Can only see what you share.",
};
export type InviteRole = keyof typeof roles;

export interface Invite {
  email: string;
  role: InviteRole;
  /** The day it was sent, as year-month-day. Empty for one that was sent just now. */
  sent?: string;
}

export interface InvitePeopleProps {
  /** The emails of everyone who joined. Each one takes a seat. */
  here: string[];
  /** Invites nobody has accepted yet. Each one takes a seat too. */
  waiting: Invite[];
  /** How many people the plan allows. */
  seats: number;
  /** Sends the invites, and gives back the emails that could not be invited. They stay in the box. Throw an error when nothing was sent. */
  onSend: (emails: string[], role: InviteRole) => Promise<string[]>;
  /** Cancels one invite. Throw an error when it did not work. Without it, invites cannot be taken back. */
  onTakeBack?: (email: string) => Promise<unknown>;
  /** Where people get more seats. Without it, there is no button for it. */
  seatsHref?: string;
}

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format;
const same = (one: string, other: string) => one.toLowerCase() === other.toLowerCase();
const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const easing = "cubic-bezier(0.16, 1, 0.3, 1)";

export function InvitePeople({ here, waiting: first, seats, onSend, onTakeBack, seatsHref }: InvitePeopleProps) {
  const [waiting, setWaiting] = useState(first);
  // Other invites from outside. The same ones in a new list keep what was done here.
  const [loaded, setLoaded] = useState(first);
  if (!isSame(loaded, first)) {
    setLoaded(first);
    setWaiting(first);
  }
  const [emails, setEmails] = useState<string[]>([]);
  const [role, setRole] = useState<InviteRole>("Member");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [news, setNews] = useState("");
  const box = useRef<HTMLFormElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listTitle = useRef<HTMLHeadingElement>(null);
  /** Where each email was in the box, so it can fly from there to the list. */
  const flights = useRef(new Map<string, DOMRect>());

  const left = seats - here.length - waiting.length;
  const over = emails.length - left;

  function validate(email: string) {
    if (!/^\S+@\S+\.\S+$/.test(email)) return `“${email}” is not a full email.`;
    if (here.some((one) => same(one, email))) return `${email} is already here.`;
    if (waiting.some((one) => same(one.email, email))) return `${email} is already invited.`;
  }

  /** Mail apps copy names too, such as: Lena Hoff <lena@presets.example>. Only the emails are of use, with and without a name. */
  function paste(event: ClipboardEvent) {
    const text = event.clipboardData.getData("text");
    const found = text.includes("<") && text.match(/[^\s<>,;"'()]+@[^\s<>,;"'()]+/g);
    if (!found) return;
    event.preventDefault();
    event.stopPropagation();
    const fresh = found.filter((email, index) => !validate(email) && !emails.some((one) => same(one, email)) && found.findIndex((one) => same(one, email)) === index);
    setEmails([...emails, ...fresh]);
    setError("");
    const skipped = found.length - fresh.length;
    setNews(`Added ${fresh.length}.${skipped ? ` ${skipped} skipped, because they are already here, invited or not an email.` : ""}`);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setNews("");
    if (over > 0) return setError(left > 0 ? `You have ${left} ${left === 1 ? "seat" : "seats"} left. Remove ${over}, or get more seats.` : "All seats are taken. Get more seats first.");
    setError("");
    setSending(true);
    try {
      const failed = await onSend(emails, role);
      const sent = emails.filter((email) => !failed.some((one) => same(one, email)));
      box.current?.querySelectorAll<HTMLElement>("[data-tag]").forEach((tag) => flights.current.set(tag.dataset.tag!, tag.getBoundingClientRect()));
      // Your new list may be here already, with these invites in it.
      setWaiting((all) => [...sent.filter((email) => !all.some((one) => same(one.email, email))).map((email) => ({ email, role })), ...all]);
      setEmails(failed);
      if (sent.length) setNews(sent.length === 1 ? "1 invite sent." : `${sent.length} invites sent.`);
      if (failed.length) setError(`We could not reach ${failed.join(", ")}. Check for typing mistakes.`);
    } catch {
      setError("The invites were not sent. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  // The emails leave the box and land in the list. The invites that were there make room.
  useLayoutEffect(() => {
    const from = flights.current;
    if (!from.size || !list.current) return;
    const rows = [...list.current.children] as HTMLElement[];
    const isNew = (row: HTMLElement) => from.has(row.dataset.email!);
    const moved = rows.filter(isNew).reduce((sum, row) => sum + row.offsetHeight, 0);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rows.forEach((row, index) => {
        if (!isNew(row)) return row.animate({ transform: [`translateY(${-moved}px)`, "none"] }, { duration: 420, easing });
        const text = row.querySelector<HTMLElement>("[data-name]")!;
        const [start, end] = [from.get(row.dataset.email!)!, text.getBoundingClientRect()];
        const timing = { duration: 520, delay: Math.min(index, 8) * 45, easing, fill: "backwards" as const };
        // 8 pixels is the space inside a tag.
        text.animate({ transform: [`translate(${start.x + 8 - end.x}px, ${start.y + start.height / 2 - end.y - end.height / 2}px)`, "none"] }, timing);
        row.querySelectorAll("[data-rest]").forEach((rest) => rest.animate({ opacity: [0, 1] }, { ...timing, delay: timing.delay + 160 }));
      });
    }
    flights.current = new Map();
  }, [waiting]);

  return (
    <Card className="@container w-full max-w-3xl gap-0 p-0 text-sm">
      <div className="grid @2xl:grid-cols-[1fr_19rem]">
        <form ref={box} onSubmit={submit} noValidate className="flex min-w-0 flex-col gap-5 p-4 @lg:p-5">
          <div>
            <h2 className="text-lg leading-6 font-semibold">Invite people</h2>
            <p className="mt-0.5 text-muted-foreground">They get an email with a link to join.</p>
          </div>
          <Field onPasteCapture={paste}>
            <FieldLabel>Emails</FieldLabel>
            <TagInput
              value={emails}
              onValueChange={(next) => {
                setEmails(next);
                setError("");
              }}
              validate={validate}
              separator={/[\s,;]+/}
              inputMode="email"
              placeholder="Type or paste one or many"
              readOnly={sending}
              // Two lines high from the start, so it looks like a place for many.
              className="[&>:first-child]:min-h-18 [&>:first-child]:items-start"
            />
          </Field>
          <div className="flex flex-wrap items-end gap-3">
            <Field className="w-40 flex-1">
              <FieldLabel>Role</FieldLabel>
              <Select<InviteRole> value={role} onValueChange={(next) => next && setRole(next)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(roles).map(([name, text]) => (
                    <SelectItem key={name} value={name}>
                      <span className="block font-medium">{name}</span>
                      <span className="block text-xs text-muted-foreground">{text}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Button type="submit" loading={sending} disabled={emails.length === 0} focusableWhenDisabled className="min-w-36 tabular-nums @max-sm:w-full">
              {emails.length > 1 ? `Send ${emails.length} invites` : "Send invite"}
            </Button>
          </div>
          <p role="alert" className="text-destructive wrap-anywhere empty:hidden">
            {error}
          </p>
          <p role="status" className="sr-only">
            {news}
          </p>
        </form>
        <div className="mx-4 rounded-lg bg-muted p-4 @lg:mx-5 @2xl:my-6 @2xl:ml-0">
          <UsageMeter
            label="Seats"
            limit={seats}
            parts={[
              { label: "Joined", value: here.length },
              { label: "Waiting", value: waiting.length },
              { label: "In this invite", value: emails.length },
            ]}
            action={
              seatsHref && (
                <a href={seatsHref} className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "bg-card hover:bg-card/60")}>
                  Get more
                </a>
              )
            }
          />
        </div>
      </div>
      <section aria-labelledby="invite-people-waiting">
        <h3 ref={listTitle} id="invite-people-waiting" tabIndex={-1} className="px-4 pt-4 pb-2 text-base font-semibold outline-none @lg:px-5">
          Waiting to join
        </h3>
        {waiting.length === 0 && <p className="px-4 pb-5 text-muted-foreground @lg:px-5">Nobody. People you invite stay here until they join.</p>}
        <ul ref={list} className="px-4 pb-3 @lg:px-5">
          {waiting.map(({ email, role, sent }) => (
            <li key={email} data-email={email} className="min-h-12 items-center gap-x-3 py-2.5 not-first:border-t @max-md:grid @max-md:grid-cols-[auto_minmax(0,1fr)_auto] @max-md:gap-y-1 @md:flex @md:py-0">
              <Avatar data-rest name={email} size="sm" aria-hidden="true" className="row-span-2 border border-dashed border-current" />
              {/* On a phone the address has the whole width, and the button stands below it. A very long one goes on a second line, after the @. */}
              <span className="min-w-0 flex-1 @max-md:contents">
                <span data-name title={email} className="relative z-10 col-span-2 block leading-5 font-medium wrap-anywhere @md:truncate">
                  {email.split("@")[0]}@<wbr />
                  {email.split("@").slice(1).join("@")}
                </span>
                <span data-rest className="block text-xs text-muted-foreground @max-md:col-start-2 @md:hidden">
                  {role}, {sent ? day(new Date(sent)) : "just now"}
                </span>
              </span>
              <span data-rest className="w-20 @max-md:hidden">
                <Badge variant="secondary">{role}</Badge>
              </span>
              <span data-rest className="w-20 text-muted-foreground tabular-nums @max-md:hidden">
                {sent ? day(new Date(sent)) : "Just now"}
              </span>
              {onTakeBack && (
                <span data-rest>
                  <ConfirmButton
                    action="Take back"
                    done="Taken back"
                    problem="Still open"
                    aria-label={`Take back the invite to ${email}`}
                    onConfirm={async () => {
                      await onTakeBack(email);
                      // The row and its button go away, so the keyboard continues from the title.
                      listTitle.current?.focus();
                      setWaiting((all) => all.filter((one) => one.email !== email));
                      setNews(`The invite to ${email} was taken back. One seat is free.`);
                    }}
                  />
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </Card>
  );
}
