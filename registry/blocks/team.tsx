"use client";

import { Accordion } from "@base-ui/react/accordion";
import { useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { IconMorph } from "@/components/presets/icon-morph";
import { idOf, TeamGallery, TeamList } from "@/components/presets/team-layouts";
import { cn } from "@/lib/utils";

export interface TeamPerson {
  /** Needed only when two people have the same name. */
  id?: string;
  name: string;
  role: string;
  /** The address of a square picture. Without it, the first letters of the name show. */
  photo?: string;
  /** A large picture for the card, such as a portrait or the hands at work. Use one for everybody, or for nobody. */
  picture?: { src: string; alt: string };
  about: string;
  facts?: { label: string; value: string }[];
  email?: string;
}

export interface TeamProps {
  /** Ask them before you publish anything. */
  people: TeamPerson[];
  title: string;
  /** A sentence below the title. */
  text?: string;
  /** The id or name of the person who is open at the start, or null for nobody. The first person if you leave it out. */
  defaultOpen?: string | null;
  /** cards: press a person to read more. gallery: one person large, the others small. list: everybody in rows, nothing to press. */
  layout?: "cards" | "gallery" | "list";
}

/** While a panel further up closes, the page would slide away. This keeps the pressed person in place. */
function holdInPlace(element: HTMLElement, duration = 320) {
  const top = element.getBoundingClientRect().top;
  const end = performance.now() + duration;
  requestAnimationFrame(function hold(now) {
    const moved = element.getBoundingClientRect().top - top;
    if (Math.abs(moved) > 0.5) window.scrollBy({ top: moved, behavior: "instant" });
    if (now < end) requestAnimationFrame(hold);
  });
}

export function Team({ people, title, text, defaultOpen, layout = "cards" }: TeamProps) {
  return (
    <section aria-labelledby="team-title" className="@container w-full px-4 py-16 @3xl:py-20">
      <div className={cn("mx-auto max-w-6xl", layout === "list" && "grid gap-x-16 gap-y-10 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]")}>
        <div className={cn(layout === "list" && "self-start @4xl:sticky @4xl:top-16")}>
          <h2 id="team-title" className="max-w-xl text-3xl font-semibold tracking-tight text-balance @3xl:text-[2.625rem] @3xl:leading-[1.15]">
            {title}
          </h2>
          {text && <p className="mt-3 max-w-xl text-lg text-balance text-muted-foreground">{text}</p>}
        </div>
        {layout === "cards" && <TeamCards people={people} defaultOpen={defaultOpen} />}
        {layout === "gallery" && <TeamGallery people={people} defaultOpen={defaultOpen} />}
        {layout === "list" && <TeamList people={people} />}
      </div>
    </section>
  );
}

function TeamCards({ people, defaultOpen = people[0] && idOf(people[0]) }: Pick<TeamProps, "people" | "defaultOpen">) {
  const [open, setOpen] = useState<string | undefined>(defaultOpen ?? undefined);
  // Two people in the same row share the same place, so only the words change and nothing folds.
  const [isSwap, setIsSwap] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const large = people.some((person) => person.picture);

  function change(name: string | undefined) {
    const find = (id?: string) => list.current?.querySelector<HTMLElement>(`[data-person="${id && CSS.escape(id)}"]`);
    const from = find(open);
    const to = find(name);
    setIsSwap(!!from && !!to && from.offsetTop === to.offsetTop);
    if (from && to && from.offsetTop < to.offsetTop) holdInPlace(to);
    setOpen(name);
  }

  // Each panel comes right after its person, for keyboards and screen readers. Dense rows then place it below the whole row.
  return (
    <Accordion.Root
      ref={list}
      value={open ? [open] : []}
      onValueChange={(value: string[]) => change(value.at(-1))}
      // The closed texts stay in the page, so search engines read them and a search in the page opens them.
      hiddenUntilFound
      data-swap={isSwap || undefined}
      className={cn(
        "group/team mt-10 grid [--open:color-mix(in_oklab,var(--chosen)_40%,var(--background))] grid-flow-dense gap-x-3",
        large ? "grid-cols-2 gap-x-4 @2xl:grid-cols-3 @3xl:grid-cols-4 @3xl:gap-x-5" : "@max-lg:border-t @lg:grid-cols-2 @2xl:grid-cols-3 @4xl:grid-cols-4",
      )}
    >
      {people.map((person) => (
        <Accordion.Item key={idOf(person)} value={idOf(person)} className="group/person contents">
          <Accordion.Header className={large ? "pb-3" : "@lg:pb-3"}>
            <Accordion.Trigger
              data-person={idOf(person)}
              className={cn(
                "group/card relative flex w-full cursor-pointer text-left outline-ring transition-colors focus-visible:outline-2",
                large
                  ? "h-full flex-col-reverse justify-end gap-3 rounded-3xl pb-4 data-panel-open:bg-(--open)"
                  : [
                      "items-center gap-4 rounded-md py-3.5 @max-lg:focus-visible:-outline-offset-2",
                      "@lg:h-full @lg:min-h-46 @lg:flex-col @lg:items-start @lg:justify-between @lg:rounded-2xl @lg:bg-muted @lg:p-5 @lg:hover:bg-secondary @lg:data-panel-open:bg-(--open)",
                    ],
              )}
            >
              {!large && <Avatar name={person.name} src={person.photo} aria-hidden="true" className="size-11 text-sm @lg:size-14 @lg:text-base" />}
              <span className={cn("min-w-0 wrap-anywhere", large ? "relative block w-full px-3" : "flex-1 @lg:flex-none")}>
                <span className={cn("block text-base font-semibold", large && "pe-7 @3xl:text-lg")}>{person.name}</span>
                <span className="mt-0.5 block text-sm font-normal text-muted-foreground">{person.role}</span>
                {large && <IconMorph icon="plus" active={open === idOf(person)} strokeWidth={1.75} className="absolute end-3 top-0.75 size-4.5 text-muted-foreground @3xl:top-1.25" />}
              </span>
              {large && (
                <span className="grid aspect-4/5 w-full shrink-0 place-items-center overflow-hidden rounded-3xl bg-muted">
                  {person.picture ? (
                    <img
                      src={person.picture.src}
                      alt={person.picture.alt}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-103 motion-reduce:transition-none"
                    />
                  ) : (
                    <Avatar name={person.name} src={person.photo} aria-hidden="true" className="size-20 text-xl" />
                  )}
                </span>
              )}
              {!large && <IconMorph icon="plus" active={open === idOf(person)} strokeWidth={1.75} className="size-4.5 shrink-0 text-muted-foreground @lg:absolute @lg:top-5 @lg:right-5" />}
              {/* The corner of the panel that points at this person. It covers the line of the panel below. */}
              <span
                aria-hidden="true"
                className={cn("absolute -bottom-[1.25rem] left-10 z-1 hidden size-3.5 rotate-45 rounded-tl-[3px] bg-(--open)", large ? "group-data-open/person:block" : "group-data-open/person:@lg:block")}
              />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel
            className={cn(
              "col-span-full h-(--accordion-panel-height) overflow-hidden transition-[height,opacity] duration-280 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              "data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0",
              "group-data-swap/team:transition-none",
              !large && "@max-lg:data-open:border-b",
            )}
          >
            <div className={large ? "pb-6" : "@lg:pb-3"}>
              <Details person={person} large={large} />
            </div>
          </Accordion.Panel>
          {/* Without JavaScript nobody can open the others, so their texts show below them. */}
          {idOf(person) !== defaultOpen && (
            <noscript className="col-span-full @lg:pb-3 [@media(scripting:none)]:block">
              <Details person={person} large={large} />
            </noscript>
          )}
          {!large && <div aria-hidden="true" className="border-b group-data-open/person:hidden @lg:hidden" />}
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}

function Details({ person, large }: { person: TeamPerson; large: boolean }) {
  return (
    <div className={cn("grid gap-6 @3xl:grid-cols-[3fr_2fr] @3xl:gap-12", large ? "rounded-3xl bg-(--open) p-5 @lg:p-6 @3xl:p-8" : "pb-6 @max-lg:pl-15 @lg:rounded-2xl @lg:bg-(--open) @lg:p-6 @3xl:p-8")}>
      <p className="text-base leading-7 text-pretty transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0 @3xl:text-lg @3xl:leading-8">{person.about}</p>
      <dl className="grid content-start gap-4 text-sm transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
        {person.facts?.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-pretty">{value}</dd>
          </div>
        ))}
        {person.email && (
          <div>
            <dt className="text-muted-foreground">Write to {person.name.split(" ")[0]}</dt>
            <dd className="mt-0.5">
              <a href={`mailto:${person.email}`} className="inline-block rounded-sm py-0.5 underline underline-offset-4 outline-ring wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-2">
                {person.email}
              </a>
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
