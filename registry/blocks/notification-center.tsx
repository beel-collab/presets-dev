"use client";

import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/presets/drawer";
import { NotificationList } from "@/components/presets/notification-center-list";
import { type NotificationChange, type NotificationItem, useNotifications } from "@/components/presets/notification-center-state";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/presets/popover";
import { cn } from "@/lib/utils";

export interface NotificationCenterProps {
  /** Newest first. Leave it out while you load. */
  notifications?: NotificationItem[];
  /** Saves one change on your server. Throw an error when it did not work, and it goes back. */
  onChange: (change: NotificationChange) => Promise<unknown>;
  /** Shows gray shapes while you load the notifications. */
  loading?: boolean;
  /** Pass it when loading did not work. It is called when people press "Try again". */
  onRetry?: () => void;
  locale?: string;
  className?: string;
}

const none: NotificationItem[] = [];
const titleLook = "min-w-0 truncate text-base leading-6 font-semibold";

/** The list in a card, for a page of its own. */
export function NotificationCenter({ notifications, onChange, loading, locale = "en-US", className, ...rest }: NotificationCenterProps) {
  const state = useNotifications(notifications ?? none, onChange);
  return (
    <Card className={cn("max-h-[40rem] w-full max-w-xl gap-0 overflow-hidden p-0", className)}>
      <NotificationList state={state} title={<h2 className={titleLook}>Notifications</h2>} locale={locale} loading={loading || !(notifications || rest.onRetry)} {...rest} />
    </Card>
  );
}

const phone = "(max-width: 639px)";
const sheetHeights = [1];

function onPhoneChange(update: () => void) {
  const query = matchMedia(phone);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

/** The bell for the top of your app. It opens the list below itself, or as a sheet on phones. */
export function NotificationBell({ notifications, onChange, loading, locale = "en-US", className, ...rest }: NotificationCenterProps) {
  const state = useNotifications(notifications ?? none, onChange);
  const isPhone = useSyncExternalStore(onPhoneChange, () => matchMedia(phone).matches, () => false);
  const content = useRef<HTMLDivElement>(null);
  const count = state.unread.length;
  const list = (title: ReactNode) => <NotificationList state={state} title={title} locale={locale} loading={loading || !(notifications || rest.onRetry)} {...rest} />;
  /** From the first notification, the arrow keys reach all others. */
  const first = () => content.current?.querySelector<HTMLElement>("[data-notification=open]") ?? true;
  const bell = (
    <Button variant="ghost" size="icon" className={cn("text-muted-foreground hover:text-foreground aria-expanded:bg-accent aria-expanded:text-foreground", className)}>
      <BellIcon count={count} />
      <span className="sr-only">Notifications{count > 0 && `, ${count} unread`}</span>
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 left-1/2 grid h-4 w-max min-w-4 place-items-center rounded-full bg-destructive px-1 text-[0.6875rem] leading-4 font-semibold text-primary-foreground ring-2 ring-background transition-[scale] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none starting:scale-0"
        >
          <span className="flex">
            <AnimatedCounter value={Math.min(count, 99)} />
            {count > 99 && "+"}
          </span>
        </span>
      )}
    </Button>
  );

  if (isPhone) {
    return (
      <Drawer side="bottom" snapPoints={sheetHeights}>
        <DrawerTrigger render={bell} />
        <DrawerContent showCloseButton={false} initialFocus={first} className="h-[calc(100%-2.5rem)]">
          <div ref={content} className="flex min-h-0 flex-1 flex-col pb-[env(safe-area-inset-bottom)]">
            {list(<DrawerTitle className={titleLook}>Notifications</DrawerTitle>)}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Popover>
      <PopoverTrigger render={bell} />
      <PopoverContent ref={content} align="end" initialFocus={first} className="flex max-h-[min(38rem,var(--available-height))] w-[27rem] flex-col overflow-hidden p-0">
        {list(<PopoverTitle className={titleLook}>Notifications</PopoverTitle>)}
      </PopoverContent>
    </Popover>
  );
}

/** Swings once when there is more to read than before. */
function BellIcon({ count }: { count: number }) {
  const icon = useRef<SVGSVGElement>(null);
  const before = useRef(count);
  const [said, setSaid] = useState({ count, text: "" });
  if (said.count !== count) setSaid({ count, text: count > said.count ? `${count} unread notifications` : "" });

  useEffect(() => {
    const isMore = count > before.current;
    before.current = count;
    if (!isMore || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    icon.current?.animate({ rotate: ["0deg", "14deg", "-11deg", "7deg", "-3deg", "0deg"] }, { duration: 700, easing: "ease-in-out" });
  }, [count]);

  return (
    <>
      <svg ref={icon} viewBox="0 0 24 24" className="size-5! origin-[50%_10%]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10zM10 20a2.2 2.2 0 0 0 4 0" />
      </svg>
      <span role="status" className="sr-only">
        {said.text}
      </span>
    </>
  );
}
