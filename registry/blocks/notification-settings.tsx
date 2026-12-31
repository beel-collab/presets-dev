"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { EmptyState } from "@/components/presets/empty-state";
import { type Choice, MessageRow, type Way, ways } from "@/components/presets/notification-settings-row";
import { Skeleton } from "@/components/presets/skeleton";

export interface Message {
  id: string;
  name: string;
  description?: string;
  /** The ways that are on. */
  by: Way[];
  /** Ways that people cannot turn off. These also arrive during a pause. */
  always?: Way[];
}

export interface MessageGroup {
  title: string;
  messages: Message[];
}

export interface NotificationSettingsProps {
  /** The messages that you send, in groups. Leave it out while you load. */
  groups?: MessageGroup[];
  email: string;
  /** Null when there is no number yet. The phone column is then off. */
  phone: string | null;
  /** When the pause ends, such as "2027-03-01T08:00:00Z". */
  pausedUntil?: string | null;
  /** Shows gray shapes while you load the choices. */
  loading?: boolean;
  /** Saves one or more choices at a time. Throw an error when it did not work, and they go back. */
  onSave: (choices: Choice[]) => Promise<unknown>;
  /** Saves the end of the pause, or null when people resume. Throw an error when it did not work, and it goes back. */
  onPause: (until: Date | null) => Promise<unknown>;
  /** Where people change their email and phone number. Without it, there is no link. */
  profileHref?: string;
  locale?: string;
}

const never = () => () => {};
const keyOf = ({ id, way }: Pick<Choice, "id" | "way">) => `${id} ${way}`;
const link = "rounded-sm text-foreground underline underline-offset-4 outline-ring focus-visible:outline-2 focus-visible:outline-offset-2";

/** The ends people can pick from. Days start at 9 in the morning. */
function pauseEnds(now: Date) {
  const morning = (days: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 9);
  const toMonday = (8 - now.getDay()) % 7 || 7;
  return [
    { label: "For an hour", until: new Date(now.getTime() + 60 * 60 * 1000) },
    { label: "Until tomorrow", until: morning(1) },
    ...(toMonday > 1 ? [{ label: "Until Monday", until: morning(toMonday) }] : []),
    { label: "For two weeks", until: morning(14) },
  ];
}

function writeEnd(until: Date, locale: string) {
  const days = Math.round((new Date(until).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86_400_000);
  const day: Intl.DateTimeFormatOptions = days < 1 ? {} : days < 7 ? { weekday: "short" } : { month: "short", day: "numeric" };
  return until.toLocaleString(locale, { ...day, hour: "numeric", minute: "2-digit" });
}

export function NotificationSettings({ groups, loading, ...props }: NotificationSettingsProps) {
  if (loading || !groups) return <Loading />;
  return <Choices groups={groups} {...props} />;
}

function Choices({ groups, email, phone, pausedUntil, onSave, onPause, profileHref, locale = "en-US" }: NotificationSettingsProps & { groups: MessageGroup[] }) {
  /** Only what people changed here. Everything else comes from the groups. */
  const [changed, setChanged] = useState<Record<string, boolean>>({});
  const [until, setUntil] = useState(pausedUntil ? new Date(pausedUntil) : null);
  const [ends, setEnds] = useState<ReturnType<typeof pauseEnds>>([]);
  const [saved, setSaved] = useState(0);
  const [news, setNews] = useState("");
  /** What did not save: choices, or a pause. */
  const [problem, setProblem] = useState<{ choices: Choice[] } | { until: Date | null } | null>(null);
  // The server does not know the time zone, so the end of a pause is written in the browser.
  const inBrowser = useSyncExternalStore(never, () => true, () => false);
  /** Counts the changes, so a late answer never undoes a newer choice. */
  const last = useRef<Record<string, number>>({});
  const count = useRef(0);
  /** What your server took since the page opened. */
  const kept = useRef<Record<string, boolean>>({});
  const keptUntil = useRef(until);
  /** A box saves one change after the other, and so does the pause. An old change never lands on top of a new one. */
  const line = useRef<Record<string, Promise<void>>>({});
  /** People can press one box and move over others to give them the same choice. */
  const paint = useRef<{ start: Choice; changes: Choice[] } | null>(null);
  const pauseButton = useRef<HTMLButtonElement>(null);
  const againButton = useRef<HTMLButtonElement>(null);
  const pressed = useRef(false);
  const title = useRef<HTMLHeadingElement>(null);

  const messages = groups.flatMap((group) => group.messages);
  const isOn = (message: Message, way: Way) => Boolean(message.always?.includes(way) || (changed[keyOf({ id: message.id, way })] ?? message.by.includes(way)));
  const closed: Way[] = phone ? [] : ["phone"];

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(0), 2500);
    return () => clearTimeout(timer);
  }, [saved]);

  useEffect(() => {
    if (!until) return;
    // A timer cannot be longer than 24 days. The page is loaded again before that.
    const timer = setTimeout(() => setUntil(null), Math.min(Math.max(until.getTime() - Date.now(), 0), 2 ** 31 - 1));
    return () => clearTimeout(timer);
  }, [until]);

  // The button that was pressed is replaced by another one, so the keyboard goes on there.
  useEffect(() => {
    if (pressed.current && document.activeElement === document.body) (problem ? againButton : pauseButton).current?.focus();
    pressed.current = false;
  }, [until, problem]);

  function show(choices: Choice[]) {
    setChanged((all) => ({ ...all, ...Object.fromEntries(choices.map((choice) => [keyOf(choice), choice.on])) }));
  }

  function save(choices: Choice[]) {
    if (choices.length === 0) return;
    const number = ++count.current;
    const isLast = (choice: Choice) => last.current[keyOf(choice)] === number;
    const keys = choices.map(keyOf);
    keys.forEach((key) => (last.current[key] = number));
    show(choices);
    setProblem((now) => {
      const others = now && "choices" in now ? now.choices.filter((choice) => !keys.includes(keyOf(choice))) : [];
      return others.length ? { choices: others } : null;
    });
    const work = Promise.all(keys.map((key) => line.current[key])).then(async () => {
      // People changed some of them again while this waited.
      const now = choices.filter(isLast);
      if (now.length === 0) return;
      try {
        await onSave(now);
        now.forEach((choice) => (kept.current[keyOf(choice)] = choice.on));
        setSaved(number);
        setNews("Saved");
      } catch {
        const old = now.filter(isLast);
        if (old.length === 0) return;
        const back = Object.fromEntries(old.map((choice) => [keyOf(choice), kept.current[keyOf(choice)]]).filter(([, on]) => on !== undefined));
        setChanged((all) => ({ ...Object.fromEntries(Object.entries(all).filter(([key]) => !old.some((choice) => keyOf(choice) === key))), ...back }));
        setProblem((now) => ({ choices: [...(now && "choices" in now ? now.choices : []), ...old] }));
      }
    });
    keys.forEach((key) => (line.current[key] = work));
  }

  function pause(next: Date | null) {
    const number = (last.current.pause = ++count.current);
    pressed.current = true;
    setProblem(null);
    setUntil(next);
    line.current.pause = (line.current.pause ?? Promise.resolve()).then(async () => {
      try {
        await onPause(next);
        keptUntil.current = next;
        if (last.current.pause === number) setNews(next ? `Paused until ${writeEnd(next, locale)}` : "Messages are on again");
      } catch {
        if (last.current.pause !== number) return;
        pressed.current = true;
        setUntil(keptUntil.current);
        setProblem({ until: next });
      }
    });
  }

  function pressBox(event: PointerEvent, start: Choice) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const now = { start, changes: [] };
    paint.current = now;
    window.addEventListener(
      "pointerup",
      () => {
        save(now.changes);
        // After this press, so its click does not change the first box back.
        setTimeout(() => paint.current === now && (paint.current = null));
      },
      { once: true },
    );
  }

  function enterBox(event: PointerEvent, choice: Choice) {
    const now = paint.current;
    if (!now || event.buttons !== 1) return;
    const added = (now.changes.length ? [choice] : [now.start, choice]).map((one) => ({ ...one, on: now.start.on })).filter((one) => !isAlready(one));
    now.changes.push(...added);
    show(added);
  }

  function isAlready(choice: Choice) {
    const message = messages.find(({ id }) => id === choice.id);
    return !message || isOn(message, choice.way) === choice.on;
  }

  return (
    <Card
      data-paused={until ? "" : undefined}
      className="group/settings @container w-full max-w-2xl gap-0 overflow-hidden p-0 text-sm"
      onKeyDown={moveWithArrows}
      onClickCapture={(event) => {
        if (paint.current?.changes.length) event.preventDefault();
      }}
    >
      <div className="flex items-center gap-4 px-4 py-4 @lg:px-5">
        <div className="min-w-0 flex-1">
          <h2 ref={title} className="text-lg font-semibold">
            Notifications
          </h2>
          <p className="text-pretty text-muted-foreground">
            {until ? `Paused${inBrowser ? ` until ${writeEnd(until, locale)}` : ""}` : saved ? "Saved" : "Changes are saved as you make them."}
          </p>
        </div>
        {messages.length > 0 &&
          (until ? (
            <Button ref={pauseButton} size="sm" onClick={() => pause(null)}>
              Resume now
            </Button>
          ) : (
            <DropdownMenu onOpenChange={(open) => open && setEnds(pauseEnds(new Date()))}>
              <DropdownMenuTrigger ref={pauseButton} render={<Button variant="secondary" size="sm" />}>
                Pause all
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-60">
                {ends.map((end) => (
                  <DropdownMenuItem key={end.label} className="justify-between gap-6" onClick={() => pause(end.until)}>
                    {end.label}
                    <span className="text-xs text-muted-foreground tabular-nums">{writeEnd(end.until, locale)}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ))}
      </div>
      <div role="alert" className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t bg-red-soft/50 px-4 py-3 text-destructive empty:hidden @lg:px-5">
        {problem && (
          <>
            <span className="min-w-0 flex-1 basis-48">
              {"choices" in problem
                ? `${problem.choices.length > 1 ? "Those changes were" : "That change was"} not saved.`
                : problem.until
                  ? "Your messages are not paused."
                  : "Your messages are still paused."}
            </span>
            <Button
              ref={againButton}
              variant="secondary"
              size="sm"
              className="text-foreground"
              onClick={() => {
                if ("choices" in problem) save(problem.choices);
                else pause(problem.until);
                // This button goes away.
                title.current?.closest("[data-slot=card]")?.querySelector<HTMLElement>("[role=checkbox]")?.focus();
              }}
            >
              Try again
            </Button>
          </>
        )}
      </div>
      <p role="status" className="sr-only">
        {news}
      </p>

      {messages.length === 0 ? (
        <EmptyState className="border-t" title="Nothing to choose yet" description="When there are messages for you, you choose here how you get them." />
      ) : (
        <>
          <div aria-hidden="true" className="hidden justify-end border-t bg-muted/60 pt-3 pr-5 text-xs font-medium text-muted-foreground @lg:flex">
            {ways.map((way) => (
              <span key={way.id} className="w-20 text-center">
                {way.name}
              </span>
            ))}
          </div>
          <MessageRow
            id="all"
            name="All messages"
            className="bg-muted/60 @max-lg:border-t @max-lg:bg-muted @max-lg:[&_label]:bg-card @lg:pt-1"
            description={
              <>
                To {email}
                {phone ? (
                  <>
                    {" and "}
                    <span className="whitespace-nowrap">{phone}.</span>{" "}
                  </>
                ) : profileHref ? (
                  ". For your phone, "
                ) : (
                  ". There is no phone number yet."
                )}
                {profileHref && (
                  <a href={profileHref} className={link}>
                    {phone ? "Change" : "add a number"}
                  </a>
                )}
                {profileHref && !phone && "."}
              </>
            }
            row={0}
            closed={closed}
            isOn={(way) => messages.every((message) => isOn(message, way))}
            isMixed={(way) => messages.some((message) => isOn(message, way)) && !messages.every((message) => isOn(message, way))}
            onChoose={({ way, on }) => save(messages.filter((message) => isOn(message, way) !== on && !message.always?.includes(way)).map(({ id }) => ({ id, way, on })))}
          />
          {groups.map((group) => (
            <section key={group.title} aria-label={group.title}>
              <h3 className="px-4 pt-5 pb-1 text-base font-semibold @lg:px-5 [section+section>&]:border-t">{group.title}</h3>
              <div className="divide-y">
                {group.messages.map((message) => (
                  <MessageRow
                    key={message.id}
                    id={message.id}
                    name={message.name}
                    description={message.description}
                    row={messages.indexOf(message) + 1}
                    closed={closed}
                    always={message.always}
                    isOn={(way) => isOn(message, way)}
                    onChoose={(choice) => save([choice])}
                    onPress={pressBox}
                    onEnter={enterBox}
                  />
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </Card>
  );
}

/** The arrow keys go from box to box, so people do not have to press Tab for each one. */
function moveWithArrows(event: KeyboardEvent<HTMLElement>) {
  const box = event.target as HTMLElement;
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -ways.length, ArrowDown: ways.length }[event.key];
  if (!step || box.role !== "checkbox") return;
  event.preventDefault();
  const boxes = [...event.currentTarget.querySelectorAll<HTMLElement>("[role=checkbox]")];
  let at = boxes.indexOf(box) + step;
  while (boxes[at]?.ariaDisabled === "true") at += step;
  boxes[at]?.focus();
}

function Loading() {
  return (
    <Card aria-busy="true" className="@container w-full max-w-2xl gap-0 divide-y p-0">
      <div className="flex h-19 items-center px-4 text-lg font-semibold @lg:px-5">Notifications</div>
      <span role="status" className="sr-only">
        Loading your choices
      </span>
      {[36, 28, 44, 32, 40].map((width) => (
        <div key={width} aria-hidden="true" className="flex items-center gap-4 px-4 py-4 @lg:px-5">
          <Skeleton className="h-3.5" style={{ width: `${width}%` }} />
          <div className="ml-auto flex gap-8 @lg:gap-16 @lg:pr-6">
            {ways.map(({ id }) => (
              <Skeleton key={id} className="size-4 rounded-[4px]" />
            ))}
          </div>
        </div>
      ))}
    </Card>
  );
}
