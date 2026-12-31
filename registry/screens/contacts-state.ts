"use client";

import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { addDays, dateFormatter } from "@/components/presets/calendar-dates";
import { toast } from "@/components/presets/toast";

export type EntryKind = "note" | "call" | "email" | "meeting" | "done" | "deal";
export interface Entry {
  id: string;
  kind: EntryKind;
  text: string;
  /** "2026-03-10". */
  date: string;
  by: string;
}
export const openStages = ["Talking", "Offer sent", "Agreed"] as const;
export type Stage = (typeof openStages)[number];
export interface Deal {
  id: string;
  title: string;
  /** In cents. */
  amount: number;
  stage: Stage;
}
export interface Step {
  text: string;
  /** "2026-03-11". */
  due: string;
}
export interface Contact {
  id: string;
  name: string;
  job: string;
  company: string;
  email: string;
  phone: string;
  place: string;
  /** The colleague who takes care of them. */
  owner: string;
  /** The next thing to do. Missing when nothing is planned. */
  next?: Step;
  deals: Deal[];
  /** Newest first. */
  history: Entry[];
}

/** One change. Merging takes two people away and brings one back. */
export interface ContactChange {
  before: Contact[];
  after: Contact[];
  /** What happened, such as "Added Paige Nash". */
  text: string;
}
/** Saves one change. Throw an error when it did not work. */
export type SaveContacts = (change: ContactChange) => Promise<unknown>;

export const newId = () => `new-${Date.now()}-${Math.round(performance.now() * 10)}`;

function put(all: Contact[], gone: Contact[], come: Contact[]) {
  const next = new Map(come.map((one) => [one.id, one]));
  const old = new Set(gone.map(({ id }) => id));
  const kept = all.flatMap((one) => {
    const changed = next.get(one.id);
    next.delete(one.id);
    return changed ? [changed] : old.has(one.id) ? [] : [one];
  });
  return next.size ? [...next.values(), ...kept] : kept;
}

/** The people. A change shows at once, is saved after that, and goes back when it could not be saved. */
export function useContacts(start: Contact[], loading: boolean, onSave: SaveContacts) {
  const [contacts, setContacts] = useState(start);
  const [past, setPast] = useState<ContactChange[]>([]);
  // A message can offer Undo long after it was drawn, so it looks here.
  const latestPast = useRef(past);
  useEffect(() => {
    latestPast.current = past;
  }, [past]);
  // How often each person changed, so an old answer never overwrites something newer.
  const versions = useRef(new Map<string, number>());
  /** What the server has, for everybody who changed. Nothing means they are not there. */
  const saved = useRef(new Map<string, Contact | undefined>());
  const last = useRef(Promise.resolve());

  const [wasLoading, setWasLoading] = useState(loading);
  if (wasLoading !== loading) {
    setWasLoading(loading);
    if (!loading) setContacts(start);
  }

  function send(change: ContactChange) {
    const { before, after, text } = change;
    setContacts((all) => put(all, before, after));
    const mine = [...new Set([...before, ...after].map(({ id }) => id))].map((id) => {
      const version = (versions.current.get(id) ?? 0) + 1;
      versions.current.set(id, version);
      if (!saved.current.has(id)) saved.current.set(id, before.find((one) => one.id === id));
      return { id, version };
    });
    last.current = last.current.then(async () => {
      try {
        await onSave(change);
        for (const { id } of mine) saved.current.set(id, after.find((one) => one.id === id));
      } catch {
        // A newer change to the same person is on its way and carries everything.
        const latest = mine.filter(({ id, version }) => versions.current.get(id) === version).map(({ id }) => id);
        if (!latest.length) return;
        const back = latest.flatMap((id) => saved.current.get(id) ?? []);
        setContacts((all) => put(all, all.filter(({ id }) => latest.includes(id)), back));
        // The steps before it never arrived either, so there is nothing to undo.
        setPast((all) => all.filter((one) => ![...one.before, ...one.after].some(({ id }) => latest.includes(id))));
        toast(`Not saved: ${text}`, { type: "error", description: "The page shows what it was before.", action: { label: "Try again", onClick: () => apply(change) } });
      }
    });
  }

  function apply(change: ContactChange) {
    setPast((all) => [...all.slice(-49), change]);
    send(change);
  }

  function undo(change = latestPast.current.at(-1)) {
    const past = latestPast.current;
    if (!change || !past.includes(change)) return;
    // Later changes to the same people would be lost, so they go back one after the other.
    const ids = new Set([...change.before, ...change.after].map(({ id }) => id));
    const steps = past.slice(past.indexOf(change)).filter(({ before, after }) => [...before, ...after].some(({ id }) => ids.has(id)));
    setPast((all) => all.filter((one) => !steps.includes(one)));
    for (const step of steps.reverse()) send({ before: step.after, after: step.before, text: `Undone: ${step.text}` });
    return change;
  }

  return { contacts, apply, undo, canUndo: past.at(-1) };
}

const digits = (phone: string) => phone.replace(/\D/g, "");
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/** Why two people may be the same. */
export function getSameReason(a: Partial<Contact>, b: Contact) {
  if (a.email && plain(a.email) === plain(b.email)) return "the same email";
  if (a.phone && digits(a.phone).length > 5 && digits(a.phone) === digits(b.phone)) return "the same phone number";
  if (a.name && a.company && plain(a.name) === plain(b.name) && plain(a.company) === plain(b.company)) return "the same name and company";
}

/** Pairs of people who may be the same. It looks each one up once, so thousands are no problem. */
export function findDoubles(contacts: Contact[]) {
  const seen = new Map<string, Contact>();
  const taken = new Set<string>();
  const pairs: [Contact, Contact][] = [];
  for (const contact of contacts) {
    const phone = digits(contact.phone);
    const keys = [contact.email && `@${plain(contact.email)}`, phone.length > 5 && `+${phone}`, contact.company && `${plain(contact.name)}/${plain(contact.company)}`].filter(Boolean) as string[];
    const other = keys.map((key) => seen.get(key)).find((one) => one && !taken.has(one.id));
    if (other) {
      pairs.push([other, contact]);
      taken.add(other.id).add(contact.id);
    }
    for (const key of keys) if (!seen.has(key)) seen.set(key, contact);
  }
  return pairs;
}

/** The same for both orders of two ids. */
export const pairKey = (ids: [string, string]) => [...ids].sort().join("+");

/** People who match every word, with the best first. */
export function searchContacts(contacts: Contact[], search: string) {
  const words = plain(search).split(/\s+/).filter(Boolean);
  if (!words.length) return contacts;
  const number = digits(search);
  const rank = (contact: Contact) => {
    const name = plain(contact.name);
    const all = `${name} ${plain(contact.company)} ${plain(contact.email)} ${plain(contact.job)} ${plain(contact.place)}`;
    if (!words.every((word) => all.includes(word))) return number.length > 2 && digits(contact.phone).includes(number) ? 3 : 0;
    return name.startsWith(words[0]) ? 6 : name.includes(` ${words[0]}`) ? 5 : 4;
  };
  return contacts
    .map((contact) => ({ contact, points: rank(contact) }))
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points)
    .map(({ contact }) => contact);
}

/** Writes days the way people say them, seen from today. */
export function dayWriter(today: string, locale: string) {
  const thisYear = dateFormatter(locale, { month: "short", day: "numeric" });
  const otherYear = dateFormatter(locale, { month: "short", day: "numeric", year: "numeric" });
  const weekday = dateFormatter(locale, { weekday: "long" });
  const date = (day: string) => (day.slice(0, 4) === today.slice(0, 4) ? thisYear(day) : otherYear(day));
  return {
    date,
    past: (day: string) => (day === today ? "Today" : day === addDays(today, -1) ? "Yesterday" : date(day)),
    due(day: string) {
      if (day === today) return "Today";
      if (day === addDays(today, 1)) return "Tomorrow";
      const late = Math.round((Date.parse(today) - Date.parse(day)) / 86_400_000);
      if (late > 0) return late < 15 ? `${late} ${late === 1 ? "day" : "days"} late` : `Late, ${date(day)}`;
      return day < addDays(today, 7) ? weekday(day) : date(day);
    },
  };
}
export type DayWriter = ReturnType<typeof dayWriter>;

/** Whether an element is at least this wide. Known before the first paint, so nothing jumps. */
export function useIsWide(ref: RefObject<HTMLElement | null>, width: number) {
  const [isWide, setIsWide] = useState<boolean>();
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => element.clientWidth && setIsWide(element.clientWidth >= width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, width]);
  return isWide;
}
