"use client";

import { type ComponentProps, createContext, type ReactElement, type ReactNode, use, useState } from "react";
import { Button } from "@/components/presets/button";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/presets/drawer";
import { cn } from "@/lib/utils";

export interface DrawerStackPage {
  title: string;
  /** One line under the title. */
  description?: ReactNode;
  content: ReactNode;
  /** Buttons that stay at the lower edge. */
  footer?: ReactNode;
}

interface Stack {
  /** Opens a page on top of the one in front. */
  open: (page: string) => void;
  /** Goes one page back. On the first page, it closes the drawer. */
  back: () => void;
  /** Closes all pages. */
  close: () => void;
}

const StackContext = createContext<Stack | null>(null);

/** For your own buttons inside a page, such as going back after a form was sent. */
export function useDrawerStack() {
  const stack = use(StackContext);
  if (!stack) throw new Error("Use this inside a page of a DrawerStack.");
  return stack;
}

export interface DrawerStackProps {
  /** The button that opens it. */
  trigger: ReactElement;
  /** Every page, by its id. */
  pages: Record<string, DrawerStackPage>;
  /** The id of the first page. */
  start: string;
  side?: "right" | "left" | "bottom";
  /** Called when the first page opens and when all are closed. */
  onOpenChange?: (open: boolean) => void;
  /** For every page, such as its width. */
  className?: string;
}

/** Pages in a drawer that open more pages. The one behind steps back and stays in sight. */
export function DrawerStack({ trigger, pages, start, side = "right", onOpenChange, className }: DrawerStackProps) {
  // The path stays while pages slide out. Depth says how many are open.
  const [path, setPath] = useState([start]);
  const [depth, setDepth] = useState(0);

  function goTo(next: number) {
    if (next === depth) return;
    setDepth(next);
    if (next === 0 || depth === 0) onOpenChange?.(next > 0);
  }

  const stack: Stack = {
    open: (page) => {
      setPath([...path.slice(0, depth), page]);
      goTo(depth + 1);
    },
    back: () => goTo(Math.max(depth - 1, 0)),
    close: () => goTo(0),
  };

  function level(index: number): ReactNode {
    const page = pages[path[index]];
    const before = index > 0 && pages[path[index - 1]];
    return (
      <Drawer
        open={depth > index}
        side={side}
        snapPoints={[1]}
        onOpenChange={(open) => {
          if (!open) return goTo(index);
          setPath([start]);
          goTo(1);
        }}
      >
        {index === 0 && <DrawerTrigger render={trigger} />}
        {page && (
          <DrawerContent showCloseButton={false} className={className}>
            <DrawerHeader className="flex-row items-start gap-2 pr-3">
              {before && (
                <Button variant="ghost" size="icon" aria-label={`Back to ${before.title}`} className="-ms-2.5 rounded-full" onClick={stack.back}>
                  <svg viewBox="0 0 24 24" className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m15 5-7 7 7 7" />
                  </svg>
                </Button>
              )}
              <div className="min-w-0 flex-1 pt-1">
                <DrawerTitle className="truncate">{page.title}</DrawerTitle>
                {page.description && <DrawerDescription>{page.description}</DrawerDescription>}
              </div>
              <Button variant="ghost" size="icon" aria-label="Close" className="rounded-full text-muted-foreground" onClick={stack.close}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </Button>
            </DrawerHeader>
            <DrawerBody>{page.content}</DrawerBody>
            {page.footer && <DrawerFooter>{page.footer}</DrawerFooter>}
            {level(index + 1)}
          </DrawerContent>
        )}
      </Drawer>
    );
  }

  return <StackContext value={stack}>{level(0)}</StackContext>;
}

export interface DrawerStackLinkProps extends Omit<ComponentProps<"button">, "type" | "value"> {
  /** The id of the page to open. */
  to: string;
  /** What is set there now, such as "4 people". */
  value?: ReactNode;
}

/** A row that opens another page. */
export function DrawerStackLink({ to, value, className, children, onClick, ...props }: DrawerStackLinkProps) {
  const { open } = useDrawerStack();
  return (
    <button
      type="button"
      data-slot="drawer-stack-link"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) open(to);
      }}
      className={cn(
        "-mx-2.5 flex min-h-11 w-[calc(100%+1.25rem)] cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-start text-sm outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2",
        className,
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 font-medium">{children}</span>
      {value && <span className="shrink-0 text-muted-foreground">{value}</span>}
      <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m9 6 6 6-6 6" />
      </svg>
    </button>
  );
}
