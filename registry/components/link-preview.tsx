"use client";

import { type ComponentProps, type ReactNode, useEffect, useEffectEvent, useState } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface LinkInfo {
  title: string;
  /** The name of the site. Without it, the address of the site is shown. */
  site?: string;
  description?: string;
  /** The address of the picture. */
  picture?: string;
  /** The address of the small sign of the site. */
  icon?: string;
}

type Load = (url: string) => Promise<LinkInfo | null>;

/** Finds the links in a text, without the dot or comma behind them. */
export function findLinks(text: string) {
  const found = text.match(/https?:\/\/[^\s<>"']*[^\s<>"'.,;:!?)\]]/gi) ?? [];
  return [...new Set(found)].filter((link) => URL.canParse(link));
}

/** The links in a text people write or paste, a moment after they stop typing. */
export function useLinks(text: string) {
  const [links, setLinks] = useState<string[]>(() => findLinks(text));
  const [removed, setRemoved] = useState<string[]>([]);
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = findLinks(text);
      setLinks((now) => (now.join(" ") === next.join(" ") ? now : next));
      // Pasted again after it was gone, a link gets its preview back.
      setRemoved((now) => (now.every((link) => next.includes(link)) ? now : now.filter((link) => next.includes(link))));
    }, 300);
    return () => clearTimeout(timer);
  }, [text]);
  return { links: links.filter((link) => !removed.includes(link)), remove: (link: string) => setRemoved([...removed, link]) };
}

// The same link often shows twice, first while people write and then in the message.
const known = new WeakMap<Load, Map<string, Promise<LinkInfo | null>>>();
function ask(load: Load, url: string) {
  const own = known.get(load) ?? new Map<string, Promise<LinkInfo | null>>();
  known.set(load, own);
  const answer = own.get(url) ?? load(url);
  own.set(url, answer);
  // After a failure, the next try asks again.
  answer.then((info) => info || own.delete(url), () => own.delete(url));
  return answer;
}

const words = { failed: "This page has no preview.", retry: "Try again", remove: "Remove the preview", newTab: "opens in a new tab" };

export interface LinkPreviewProps extends Omit<ComponentProps<"div">, "children"> {
  url: string;
  /** What the page says about itself, when you already have it. */
  info?: LinkInfo;
  /** Gets it from your server. Return null when the page has nothing to show. */
  load?: Load;
  /** A line with a small picture, or a card with a large one on top. */
  layout?: "row" | "card";
  /** Shows an X, for a preview in a message people still write. */
  onRemove?: () => void;
  labels?: Partial<typeof words>;
}

export function LinkPreview({ url, info: given, load, layout = "row", onRemove, labels, className, ...props }: LinkPreviewProps) {
  const text = { ...words, ...labels };
  const [answer, setAnswer] = useState<{ url: string; info: LinkInfo | null } | null>(null);
  const [tries, setTries] = useState(0);
  const [broken, setBroken] = useState<string>();
  const info = given ?? (answer?.url === url ? answer.info : undefined);
  const waiting = info === undefined && Boolean(load);

  const start = useEffectEvent(() => (given || !load ? null : ask(load, url)));
  useEffect(() => {
    let wanted = true;
    start()?.then(
      (found) => wanted && setAnswer({ url, info: found }),
      () => wanted && setAnswer({ url, info: null }),
    );
    return () => {
      wanted = false;
    };
  }, [url, tries]);

  // A link from another person can be a script. Only real web addresses become links.
  if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) return null;
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^www\./, "");
  const picture = info?.picture && info.picture !== broken ? info.picture : undefined;
  const card = layout === "card";
  /** A line without a picture has only a small letter or globe. */
  const small = !card && !waiting && !picture;
  const site = info?.site ?? host;

  let head: ReactNode;
  if (waiting) head = <span className="size-full animate-pulse bg-secondary motion-reduce:animate-none" />;
  else if (picture) head = <Picture key={picture} src={picture} onError={() => setBroken(picture)} />;
  else
    head = (
      <span className="grid size-full place-items-center bg-secondary text-lg font-semibold text-muted-foreground uppercase">
        {info ? (
          site[0]
        ) : (
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM3.8 9.5h16.4M3.8 14.5h16.4M12 3.5c4.5 5 4.5 12 0 17-4.5-5-4.5-12 0-17Z" />
          </svg>
        )}
      </span>
    );

  return (
    <div
      data-slot="link-preview"
      aria-busy={waiting || undefined}
      className={cn(
        "relative flex w-full overflow-hidden rounded-xl border bg-card text-start text-sm text-card-foreground transition-colors has-[a:hover]:border-input has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 outline-ring",
        card ? "max-w-sm flex-col" : "h-26",
        className,
      )}
      {...props}
    >
      {/* Without a picture a card has no empty box on top. */}
      {(!card || waiting || picture) && (
        <div aria-hidden="true" className={cn("flex shrink-0 overflow-hidden", card ? "aspect-[1.91] w-full" : small ? "ms-4 size-12 self-center rounded-lg" : "w-20 sm:w-32")}>
          {head}
        </div>
      )}
      <div className={cn("flex min-w-0 flex-1 flex-col justify-center px-4", card ? "py-3.5" : "py-2", small && "ps-3.5")}>
        {info && (
          <p className={cn("flex items-center gap-1.5 text-xs leading-5 text-muted-foreground", onRemove && !card && "pe-7")}>
            {info.icon && <img src={info.icon} alt="" width={14} height={14} className="size-3.5 rounded-xs" />}
            <span className="truncate">{site}</span>
          </p>
        )}
        <p className={cn("leading-5.5 font-medium", card ? "mt-0.5 line-clamp-2 text-base" : info ? "line-clamp-2 text-balance" : "truncate", onRemove && !card && "pe-7")}>
          <a href={url} target="_blank" rel="noopener noreferrer" className="outline-hidden after:absolute after:inset-0">
            {/* A number stays with the word after it, as in "1 November". */}
            {info ? info.title.replace(/(\d) (?=\p{L})/gu, "$1\u00a0") : host + (pathname === "/" ? "" : pathname)}
            <span className="sr-only">, {text.newTab}</span>
          </a>
        </p>
        {waiting ? (
          <span className="mt-1.5 flex h-4 items-center">
            <span className="h-2.5 w-3/5 animate-pulse rounded-full bg-secondary motion-reduce:animate-none" />
          </span>
        ) : info ? (
          info.description && <p className={cn("text-muted-foreground", card ? "mt-1 line-clamp-2" : "truncate")}>{info.description}</p>
        ) : (
          <p className="text-muted-foreground">
            {text.failed}{" "}
            {load && (
              <button
                type="button"
                onClick={() => {
                  setAnswer(null);
                  setTries(tries + 1);
                }}
                className="relative z-1 -my-1 cursor-pointer rounded-xs py-1 font-medium text-foreground underline decoration-muted-foreground/50 underline-offset-4 outline-ring hover:decoration-current focus-visible:outline-2"
              >
                {text.retry}
              </button>
            )}
          </p>
        )}
      </div>
      {onRemove && (
        <Button
          variant={card ? "secondary" : "ghost"}
          size="icon"
          aria-label={text.remove}
          onClick={onRemove}
          className={cn("absolute end-2 top-2 z-1 size-8 rounded-full", card ? "shadow-sm" : "text-muted-foreground")}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </Button>
      )}
    </div>
  );
}

function Picture({ src, onError }: { src: string; onError: () => void }) {
  return <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={onError} className="size-full bg-secondary object-cover transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0" />;
}
