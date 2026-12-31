"use client";

import { type ReactElement, type ReactNode, useRef, useState, useSyncExternalStore } from "react";
import { CopyButton } from "@/components/presets/copy-button";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/presets/drawer";
import { cn } from "@/lib/utils";

export interface ShareWay {
  label: string;
  /** An inline SVG. */
  icon: ReactNode;
  /** Where it goes, such as "https://example.com/post?url=...". Opens in a new tab. */
  href?: string;
  /** Instead of href, for something your app does. Return a promise, and the sheet waits for it and says how it went. */
  onSelect?: () => void | Promise<unknown>;
  /** What to say when the promise is done, such as "Posted in the team channel". */
  done?: string;
  /** What to say when it did not work. */
  failed?: string;
}

export interface ShareSheetProps {
  /** The button that opens it. */
  trigger: ReactElement;
  /** The name of what people share. */
  title: string;
  /** The whole address, with https. */
  url: string;
  /** A sentence that goes in front of the link in an email or a text message. */
  text?: string;
  /** The address of a small picture. */
  image?: string;
  /** More ways, after email and text message. */
  ways?: ShareWay[];
  /** The words over the sheet. */
  heading?: string;
  /** Called with the label of the way people took. "Copy link" and "More" are ways too. */
  onShare?: (way: string) => void;
  /** Your own way to copy, such as in a desktop app. When it throws, people get a box with the link to copy by hand. */
  write?: (text: string) => Promise<void> | void;
  className?: string;
}

const never = () => () => {};
const canShare = () => typeof navigator.share === "function";

const tile =
  "group/way flex w-full cursor-pointer flex-col items-center gap-2 rounded-lg pt-1 pb-1.5 text-center text-xs outline-ring focus-visible:outline-2 focus-visible:-outline-offset-1";
const circle = "grid size-13 place-items-center rounded-full bg-secondary transition-colors group-hover/way:bg-[color-mix(in_oklab,var(--secondary)_88%,var(--foreground))] [&_svg]:size-6";

/** A sheet from the lower edge with the link and ways to send it. */
export function ShareSheet({ trigger, title, url, text, image, ways = [], heading = "Share", onShare, write, className }: ShareSheetProps) {
  const [problem, setProblem] = useState("");
  // The last way that had to wait for an answer, and how that went.
  const [result, setResult] = useState<{ way: string; is: "busy" | "done" }>();
  // An answer that comes after the sheet was closed says nothing in the next one.
  const round = useRef(0);
  // Only phones and some computers have a share menu, so the server leaves it out.
  const hasMenu = useSyncExternalStore(never, canShare, () => false);
  const body = encodeURIComponent(text ? `${text}\n${url}` : url);

  async function openMenu() {
    setProblem("");
    try {
      await navigator.share({ title, text, url });
      onShare?.("More");
    } catch (error) {
      // People closed the menu without a choice.
      if ((error as Error).name === "AbortError") return;
      setProblem("The share menu did not open. Copy the link instead.");
    }
  }

  function start(open: boolean) {
    round.current++;
    if (!open) return;
    setProblem("");
    setResult(undefined);
  }

  async function choose({ label, onSelect, failed = "That did not work. Press it once more, or copy the link." }: ShareWay) {
    if (result?.is === "busy") return;
    setProblem("");
    setResult(undefined);
    const now = round.current;
    try {
      const answer = onSelect?.();
      if (answer instanceof Promise && label !== "More") {
        setResult({ way: label, is: "busy" });
        await answer;
        if (now === round.current) setResult({ way: label, is: "done" });
      }
      // The share menu says so itself, when people have made a choice.
      if (label !== "More") onShare?.(label);
    } catch {
      if (now !== round.current) return;
      setResult(undefined);
      setProblem(failed);
    }
  }

  const all: ShareWay[] = [
    { label: "Email", href: `mailto:?subject=${encodeURIComponent(title)}&body=${body}`, icon: <Icon path="M4 6h16v12H4zM4 7l8 6 8-6" /> },
    { label: "Text message", href: `sms:?&body=${body}`, icon: <Icon path="M12 4.5c4.7 0 8.5 3 8.5 6.9s-3.8 6.9-8.5 6.9c-.8 0-1.6-.1-2.3-.3L5.2 20l.8-3.6c-1.6-1.2-2.5-3-2.5-5 0-3.9 3.8-6.9 8.5-6.9Z" /> },
    ...ways,
    ...(hasMenu ? [{ label: "More", onSelect: openMenu, icon: <Icon path="M12 15V4M8 7.5 12 3.5l4 4M6 11H5v9h14v-9h-1" /> }] : []),
  ];

  return (
    <Drawer side="bottom" snapPoints={[1]} onOpenChange={start}>
      <DrawerTrigger render={trigger} />
      <DrawerContent className={cn("max-w-md", className)}>
        <DrawerHeader className="pb-4">
          <DrawerTitle>{heading}</DrawerTitle>
        </DrawerHeader>
        <DrawerBody className="grid grid-cols-1 gap-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-sm">
          <div className="flex items-center gap-3">
            {image && <img src={image} alt="" className="size-14 shrink-0 rounded-lg object-cover" />}
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 font-semibold">{title}</p>
              <p className="truncate text-muted-foreground">{url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</p>
            </div>
          </div>
          <ul className="-mx-3 grid grid-cols-[repeat(auto-fit,minmax(5.25rem,1fr))] gap-y-2">
            {all.map((way) => {
              const { label, icon, href } = way;
              const is = result?.way === label ? result.is : undefined;
              const content = (
                <>
                  <span className={cn(circle, is === "done" && "bg-primary text-primary-foreground group-hover/way:bg-primary")}>
                    {is === "busy" ? <Icon path="M21 12a9 9 0 1 1-6.2-8.6" className="animate-spin motion-reduce:animate-pulse" /> : is === "done" ? <Icon path="m6 12.5 4 4 8-9" className="transition-[scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:starting:scale-50" /> : icon}
                  </span>
                  {label}
                </>
              );
              return (
                <li key={label}>
                  {href ? (
                    <a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })} onClick={() => void choose(way)} className={tile}>
                      {content}
                    </a>
                  ) : (
                    <button type="button" aria-busy={is === "busy" || undefined} onClick={() => void choose(way)} className={tile}>
                      {content}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p role="alert" className="text-destructive empty:hidden">
            {problem}
          </p>
          <p role="status" className="empty:hidden">
            {result?.is === "done" && (all.find(({ label }) => label === result.way)?.done ?? "Done")}
          </p>
          <CopyButton value={url} write={write} variant="default" size="lg" className="w-full" onCopied={() => onShare?.("Copy link")}>
            Copy link
          </CopyButton>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
