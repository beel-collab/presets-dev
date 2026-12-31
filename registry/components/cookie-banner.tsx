"use client";

import { type ComponentProps, type ReactNode, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { type CookieChoice, saveCookieChoice, useCookieChoice, useCookieQuestion } from "@/components/presets/cookie-choice";
import { Switch } from "@/components/presets/switch";
import { cn } from "@/lib/utils";

export interface CookieKind {
  id: string;
  name: string;
  /** What it does for the person, in one sentence. */
  description: string;
  /** The site cannot work without it, so people cannot turn it off. */
  required?: boolean;
}

export interface CookieBannerProps extends Omit<ComponentProps<"section">, "children"> {
  kinds: CookieKind[];
  /** The page that explains your cookies. */
  policyHref: string;
  /** One or two sentences. Say what you use cookies for. */
  children?: ReactNode;
  /** Called when people answer. */
  onChoice?: (choice: CookieChoice) => void;
  /** Change it when your cookies change. Then everyone is asked again. */
  version?: string;
  /** How long an answer counts. */
  days?: number;
  /** Set to false to forget the answer when the page closes. */
  remember?: boolean;
  /** Where the answer is kept in localStorage. */
  storageKey?: string;
}

export function CookieBanner({
  kinds,
  policyHref,
  children = "We use cookies to keep you signed in. With your permission, we also use them to see which pages work well.",
  onChoice,
  version = "1",
  days = 180,
  remember = true,
  storageKey = "cookie-choice",
  className,
  ref,
  ...props
}: CookieBannerProps) {
  const id = useId();
  const question = useCookieQuestion(storageKey, version, days);
  const saved = useCookieChoice(storageKey);
  const isOpen = question !== "no";
  const [isShown, setIsShown] = useState(false);
  const [changes, setChanges] = useState<CookieChoice>({});
  const [chooses, setChooses] = useState(false);
  const banner = useRef<HTMLElement>(null);
  // Without a list, because the banner comes and goes.
  useImperativeHandle(ref, () => banner.current!);
  const before = useRef<HTMLElement>(null);

  // It stays a moment after the answer, to move out.
  if (isOpen && !isShown) {
    setIsShown(true);
    setChanges({});
    setChooses(question === "again");
  }

  useEffect(() => {
    if (question !== "again") return;
    // People opened it themselves, so the focus goes there and comes back later.
    before.current = document.activeElement as HTMLElement | null;
    banner.current?.focus();
  }, [question]);

  const isOn = ({ id: kind, required }: CookieKind) => required || (changes[kind] ?? saved?.[kind] ?? false);

  function answer(allows: (kind: CookieKind) => boolean) {
    const choice = Object.fromEntries(kinds.map((kind) => [kind.id, kind.required || allows(kind)]));
    if (banner.current?.contains(document.activeElement)) before.current?.focus();
    before.current = null;
    saveCookieChoice(choice, { storageKey, version, remember });
    onChoice?.(choice);
  }

  if (!isShown) return null;

  return (
    <section
      ref={banner}
      data-slot="cookie-banner"
      aria-labelledby={`${id}title`}
      tabIndex={-1}
      inert={!isOpen}
      data-closed={isOpen ? undefined : ""}
      // The answer takes the banner away. Then the focus goes back to where people came from.
      onFocus={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) before.current ??= event.relatedTarget as HTMLElement | null;
      }}
      onTransitionEnd={(event) => event.target === event.currentTarget && !isOpen && setIsShown(false)}
      className={cn(
        "fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-2xl border border-transparent bg-popover shadow-(--shadow-popup) p-4 text-sm text-popover-foreground outline-ring focus-visible:outline-2 sm:right-auto sm:left-4 sm:w-96",
        "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-closed:translate-y-3 data-closed:opacity-0 data-closed:duration-150 starting:translate-y-3 starting:opacity-0 motion-reduce:translate-y-0 motion-reduce:duration-[1ms]",
        className,
      )}
      {...props}
    >
      <h2 id={`${id}title`} className="text-base font-semibold">
        Cookies
      </h2>
      <p className="mt-1.5 text-muted-foreground">
        {children}{" "}
        <a href={policyHref} className="whitespace-nowrap text-foreground underline underline-offset-4 outline-ring focus-visible:outline-2">
          Cookie policy
        </a>
      </p>

      {/* Opens in place, so people do not lose sight of the other answers. */}
      <div
        id={`${id}kinds`}
        inert={!chooses}
        className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", chooses ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}
      >
        <ul className="-mx-1 min-h-0 overflow-hidden px-1">
          {kinds.map((kind) => (
            <li key={kind.id} className="flex items-start gap-4 border-t py-3 first:mt-4 last:pb-0">
              <div className="min-w-0 flex-1">
                <p id={`${id}${kind.id}`} className="font-medium">
                  {kind.name}
                </p>
                <p id={`${id}${kind.id}text`} className="mt-0.5 text-muted-foreground">
                  {kind.description}
                </p>
              </div>
              {kind.required ? (
                <span className="shrink-0 text-muted-foreground">Always on</span>
              ) : (
                <Switch
                  aria-labelledby={`${id}${kind.id}`}
                  aria-describedby={`${id}${kind.id}text`}
                  checked={isOn(kind)}
                  onCheckedChange={(on) => setChanges({ ...changes, [kind.id]: on })}
                  className="mx-0.5 mt-0.5"
                />
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Yes and no are equally easy. In many countries the law asks for that. */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => answer(() => false)}>
          Only needed
        </Button>
        <Button variant="secondary" onClick={() => answer(() => true)}>
          Accept all
        </Button>
        {chooses ? (
          <Button className="col-span-2" onClick={() => answer(isOn)}>
            Save choices
          </Button>
        ) : (
          <Button variant="link" className="col-span-2 justify-self-center" aria-expanded={false} aria-controls={`${id}kinds`} onClick={() => {
            setChooses(true);
            // The button turns into another one, so the focus goes to what just opened.
            requestAnimationFrame(() => banner.current?.querySelector<HTMLElement>("[role=switch]")?.focus({ preventScroll: true }));
          }}>
            Choose which ones
          </Button>
        )}
      </div>
    </section>
  );
}
