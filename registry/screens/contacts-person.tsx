"use client";

import { type RefObject, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { ContactsDeals, writeMoney } from "@/components/presets/contacts-deals";
import { ContactIcon, InPlace, Section } from "@/components/presets/contacts-fields";
import { ContactsHistory } from "@/components/presets/contacts-history";
import { ContactsNext, type NextIdea } from "@/components/presets/contacts-next";
import { type Contact, type DayWriter, type Entry, type EntryKind, newId } from "@/components/presets/contacts-state";
import { CopyButton } from "@/components/presets/copy-button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { cn } from "@/lib/utils";

export function checkEmail(email: string) {
  return email && !/^\S+@\S+\.\S+$/.test(email) ? "This is not a full email address." : undefined;
}

interface ContactsPersonProps {
  contact: Contact;
  /** The heading. It gets the focus when people go to this person. */
  heading: RefObject<HTMLHeadingElement | null>;
  me: string;
  colleagues: string[];
  today: string;
  nextIdeas: NextIdea[];
  days: DayWriter;
  locale: string;
  /** This person may be in the list twice. */
  isDouble: boolean;
  startsAsking: boolean;
  /** On phones: back to the list. */
  onBack?: () => void;
  onChange: (after: Contact, text: string, canUndo?: boolean) => void;
  onMerge: () => void;
  onDelete: () => void;
}

/** One person, with what to do next on top. Give it a key, so drafts never move to somebody else. */
export function ContactsPerson({ contact, heading, me, colleagues, today, nextIdeas, days, locale, isDouble, startsAsking, onBack, onChange, onMerge, onDelete }: ContactsPersonProps) {
  const [isAsking, setIsAsking] = useState(startsAsking);
  const [landing, setLanding] = useState<{ id: string; from: DOMRect }>();
  const name = contact.name.split(" ")[0];
  const change = (part: Partial<Contact>, text = `Changed ${contact.name}`) => onChange({ ...contact, ...part }, text);
  const entry = (kind: EntryKind, text: string): Entry => ({ id: newId(), kind, text, date: today, by: me });

  function finish(from: DOMRect) {
    if (!contact.next) return;
    const done = entry("done", contact.next.text);
    setLanding({ id: done.id, from });
    setIsAsking(true);
    onChange({ ...contact, next: undefined, history: [done, ...contact.history] }, `Done: ${contact.next.text}`, true);
  }

  const action = cn(buttonVariants({ variant: "secondary", size: "icon" }), "@max-2xl:h-10 @max-2xl:w-auto @max-2xl:flex-1 pointer-coarse:h-11 @2xl:pointer-coarse:w-11");

  const field = (key: "email" | "phone" | "company" | "job" | "place", label: string) => (
    <InPlace label={label} type={key === "email" ? "email" : key === "phone" ? "tel" : "text"} value={contact[key]} check={key === "email" ? checkEmail : undefined} onSave={(value) => change({ [key]: value }, `Changed the ${label.toLowerCase()} of ${contact.name}`)} />
  );

  return (
    <article aria-label={contact.name} className="@container">
      <header className="flex flex-wrap items-start gap-3 px-4 pt-3 pb-4 @2xl:gap-4 @2xl:px-8 @2xl:pt-7">
        {onBack && (
          <Button variant="ghost" size="icon" aria-label="Back to the list" onClick={onBack} className="-ml-2 size-10 pointer-coarse:size-11">
            <ContactIcon path="m14 6-6 6 6 6" className="size-5" />
          </Button>
        )}
        <Avatar name={contact.name} size="lg" aria-hidden="true" className={cn(onBack ? "size-11 text-sm" : "size-14 text-lg")} />
        <div className="min-w-0 flex-1">
          <h2 ref={heading} tabIndex={-1} className="outline-none">
            <InPlace label="Name" value={contact.name} check={(text) => (text ? undefined : "A person needs a name.")} onSave={(value) => change({ name: value })} className="h-8 text-lg font-semibold tracking-tight sm:text-lg @2xl:text-2xl" />
          </h2>
          <p className="truncate text-sm text-muted-foreground">{[contact.job, contact.company].filter(Boolean).join(", ") || "No company yet"}</p>
        </div>
        {/* On phones these are what people come for, so they get a row of their own. */}
        <div className="flex gap-2 empty:hidden @max-2xl:order-last @max-2xl:basis-full">
          {contact.phone && (
            <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} aria-label={`Call ${contact.name}`} title="Call" className={action}>
              <ContactIcon path="M6 4h3l1.5 4.5-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2L20 15v3a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z" />
              <span className="@2xl:hidden">Call</span>
            </a>
          )}
          {contact.email && (
            <a href={`mailto:${contact.email}`} aria-label={`Email ${contact.name}`} title="Email" className={action}>
              <ContactIcon path="M4 6h16v12H4zM4.5 7l7.5 6 7.5-6" />
              <span className="@2xl:hidden">Email</span>
            </a>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="More" className="pointer-coarse:size-11" />}>
            <ContactIcon path="M6 12h.01M12 12h.01M18 12h.01" className="stroke-3" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            {isDouble && <DropdownMenuItem onClick={onMerge}>Merge with their double</DropdownMenuItem>}
            <DropdownMenuItem variant="destructive" onClick={onDelete}>
              Delete {name}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <div className="grid gap-x-10 gap-y-7 px-4 pb-[max(2.5rem,env(safe-area-inset-bottom))] @2xl:px-8 @3xl:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="@3xl:col-start-1">
          <ContactsNext
            ideas={nextIdeas}
            name={name}
            next={contact.next}
            today={today}
            days={days}
            locale={locale}
            isAsking={isAsking}
            onAskingChange={setIsAsking}
            onDone={finish}
            onChange={(next, text) => change({ next }, text)}
          />
        </div>
        <div className="flex flex-col gap-7 @3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1">
          <ContactsDeals
            deals={contact.deals}
            locale={locale}
            onChange={(deals, text) => change({ deals }, text)}
            onClose={(deal, isWon) => {
              const text = `${isWon ? "Won" : "Lost"}: ${deal.title}, ${writeMoney(deal.amount, locale)}`;
              onChange({ ...contact, deals: contact.deals.filter(({ id }) => id !== deal.id), history: [entry("deal", text), ...contact.history] }, text, true);
            }}
          />
          <Section title="Details">
            <dl className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-0.5 text-sm [&_dt]:self-start [&_dt]:pt-1.5 [&_dt]:text-muted-foreground">
              <dt>Email</dt>
              <dd className="group flex items-center gap-1 [&>button:first-child]:w-fit [&>button:first-child]:max-w-full">
                {field("email", "Email")}
                {contact.email && <CopyButton value={contact.email} aria-label="Copy email" className="ml-1 size-8 shrink-0" />}
              </dd>
              <dt>Phone</dt>
              <dd>{field("phone", "Phone")}</dd>
              <dt>Company</dt>
              <dd>{field("company", "Company")}</dd>
              <dt>Job</dt>
              <dd>{field("job", "Job")}</dd>
              <dt>Place</dt>
              <dd>{field("place", "Place")}</dd>
              <dt>Owner</dt>
              <dd>
                <Select value={contact.owner} onValueChange={(owner) => owner && change({ owner }, `${owner} takes care of ${contact.name}`)}>
                  <SelectTrigger aria-label="Owner" className="-mx-2 h-8 w-fit max-w-[calc(100%+1rem)] border-0 px-2 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {colleagues.map((colleague) => (
                      <SelectItem key={colleague} value={colleague}>
                        {colleague}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </dd>
            </dl>
          </Section>
        </div>
        <div className="@3xl:col-start-1">
          <ContactsHistory
            name={name}
            entries={contact.history}
            me={me}
            days={days}
            landing={landing}
            onAdd={(kind, text) => change({ history: [entry(kind, text), ...contact.history] }, `Saved a ${kind} about ${contact.name}`)}
            onEdit={(old, text) => change({ history: contact.history.map((one) => (one.id === old.id ? { ...one, text } : one)) }, "Changed the text")}
            onDelete={(old) => onChange({ ...contact, history: contact.history.filter(({ id }) => id !== old.id) }, `Deleted a ${old.kind} about ${contact.name}`, true)}
          />
        </div>
      </div>
    </article>
  );
}
