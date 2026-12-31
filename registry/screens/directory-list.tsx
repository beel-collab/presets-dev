"use client";

import { type KeyboardEvent, type RefObject, useImperativeHandle, useRef, useState } from "react";
import { DirectoryFace } from "@/components/presets/directory-face";
import type { Colleague } from "@/components/presets/directory-people";
import { type Match, markWords } from "@/components/presets/directory-search";

export interface DirectoryListHandle {
  /** Puts the focus on somebody, or on the first one. False when nobody is there. */
  focus: (id?: string) => boolean;
}

interface DirectoryListProps {
  ref: RefObject<DirectoryListHandle | null>;
  /** Groups with a title, or one group without. */
  groups: { title?: string; matches: Match[] }[];
  search: string;
  isHere: (person: Colleague) => boolean;
  placeName: (person: Colleague) => string;
  onOpen: (id: string, pressed: HTMLElement) => void;
  /** The up arrow in the first row. */
  onLeave: () => void;
}

/** Faces in rows. The whole list is one stop for the Tab key, and the arrows go between people. */
export function DirectoryList({ ref, groups, search, isHere, placeName, onOpen, onLeave }: DirectoryListProps) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>();
  const everybody = groups.flatMap(({ matches }) => matches.map(({ person }) => person.id));
  const stop = active !== undefined && everybody.includes(active) ? active : everybody[0];
  const getButtons = () => [...(root.current?.querySelectorAll<HTMLElement>("[data-person]") ?? [])];

  useImperativeHandle(ref, () => ({
    focus(id) {
      const buttons = getButtons();
      const button = buttons.find((one) => one.dataset.person === id) ?? (id ? undefined : buttons[0]);
      button?.focus({ preventScroll: id !== undefined });
      return button !== undefined;
    },
  }));

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const buttons = getButtons();
    const at = buttons.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    let next: HTMLElement | undefined;
    if (event.key === "ArrowRight") next = buttons[at + 1];
    else if (event.key === "ArrowLeft") next = buttons[at - 1];
    else if (event.key === "Home") next = buttons[0];
    else if (event.key === "End") next = buttons.at(-1);
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      // Rows have different lengths, so go to the nearest face in the next one.
      const here = buttons[at].getBoundingClientRect();
      const isDown = event.key === "ArrowDown";
      const others = (isDown ? buttons.slice(at + 1) : buttons.slice(0, at).reverse()).map((button) => ({ button, place: button.getBoundingClientRect() }));
      const row = others.find(({ place }) => (isDown ? place.top > here.top + 1 : place.top < here.top - 1))?.place.top;
      if (row === undefined && !isDown) onLeave();
      next = others.filter(({ place }) => row !== undefined && Math.abs(place.top - row) < 1).sort((a, b) => Math.abs(a.place.left - here.left) - Math.abs(b.place.left - here.left))[0]?.button;
    } else return;
    event.preventDefault();
    next?.focus();
  }

  return (
    <div ref={root} onKeyDown={onKeyDown} className="space-y-10">
      {groups.map(({ title, matches }) => (
        <section key={title ?? ""} aria-label={title ?? "People"}>
          {title && (
            <h2 className="mb-2 flex items-baseline gap-2 text-base font-semibold">
              {title} <span className="text-sm font-normal text-muted-foreground tabular-nums">{matches.length}</span>
            </h2>
          )}
          <ul className="-mx-2 grid gap-x-2 @xl:grid-cols-2 @4xl:grid-cols-3 @7xl:grid-cols-4">
            {matches.map(({ person, why, isSkill }) => (
              <li key={person.id} className="min-w-0">
                <button
                  type="button"
                  data-person={person.id}
                  tabIndex={person.id === stop ? 0 : -1}
                  onFocus={() => setActive(person.id)}
                  onClick={(event) => onOpen(person.id, event.currentTarget)}
                  className="flex min-h-14 w-full scroll-my-24 cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-left text-sm outline-ring transition-colors hover:bg-accent focus-visible:outline-2"
                >
                  <DirectoryFace person={person} isHere={isHere(person)} />
                  <span className="grid min-w-0 flex-1">
                    <span className="truncate font-medium">
                      <Marked text={person.name} search={isSkill ? "" : search} />
                    </span>
                    {/* A long job is cut, the city never is. */}
                    <span className="flex text-muted-foreground">
                      <span className="truncate">
                        <Marked text={person.title} search={isSkill ? "" : search} />
                      </span>
                      {placeName(person) && (
                        <span className="shrink-0">
                          , <Marked text={placeName(person)} search={isSkill ? "" : search} />
                        </span>
                      )}
                    </span>
                    {why && (
                      <span className="truncate text-muted-foreground">
                        <Marked text={why} search={search} />
                      </span>
                    )}
                  </span>
                  <span className="sr-only">{isHere(person) ? "At work now" : "Not at work now"}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Marked({ text, search }: { text: string; search: string }) {
  if (!search) return text;
  return markWords(text, search).map(({ text: part, isHit }, at) =>
    isHit ? (
      <mark key={at} className="rounded-[3px] bg-yellow-soft text-yellow-ink">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
