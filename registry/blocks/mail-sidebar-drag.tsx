"use client";

import { type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { HeldMail, MailPlace } from "@/components/presets/mail-sidebar-state";

const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

interface Options {
  /** What to take along when someone pulls at this message. */
  onLift: (id: string) => string[];
  onDrop: (ids: string[], place: MailPlace) => void;
  /** The row of a message, to go back to. */
  rowOf: (id: string) => Element | null;
}

/** Carries messages to the sidebar with the mouse or a pen. A finger scrolls, so on a phone people use the menu. */
export function useMailDrag({ onLift, onDrop, rowOf }: Options) {
  const [held, setHeld] = useState<HeldMail>();
  const [press, setPress] = useState<{ id: string; x: number; y: number }>();
  const point = useRef({ x: 0, y: 0 });
  const hand = useRef<HTMLDivElement>(null);
  const wasDrag = useRef(false);

  const place = () => {
    if (hand.current) hand.current.style.translate = `${point.current.x}px ${point.current.y}px`;
  };
  const isHeld = Boolean(held);
  useLayoutEffect(place, [isHeld]);

  const under = () => document.elementFromPoint(point.current.x, point.current.y)?.closest<HTMLElement>("[data-mail-place]");
  const lift = useEffectEvent((id: string) => setHeld({ ids: onLift(id) }));
  const look = useEffectEvent(() => {
    const over = under()?.dataset.mailPlace as MailPlace | undefined;
    if (held && over !== held.over) setHeld({ ...held, over });
  });

  /** The messages shrink into the icon, or go back to their row. */
  function land(target?: Element | null, isBack = false) {
    const to = target?.getBoundingClientRect();
    if (!hand.current || !to || isStill()) return;
    const copy = hand.current.cloneNode(true) as HTMLElement;
    document.body.append(copy);
    copy
      .animate({ translate: [hand.current.style.translate, `${isBack ? to.left : to.left + to.width / 2}px ${to.top + to.height / 2}px`], scale: [1, isBack ? 1 : 0.2], opacity: [1, isBack ? 0 : 0.7] }, { duration: 240, easing: ease })
      .finished.catch(() => {})
      .finally(() => copy.remove());
    if (!isBack) target?.animate({ scale: [1, 1.35, 1] }, { duration: 320, delay: 120, easing: "ease-out" });
  }

  const drop = useEffectEvent((isCanceled: boolean) => {
    if (!held) return;
    const target = isCanceled ? undefined : under();
    const over = target?.dataset.mailPlace as MailPlace | undefined;
    if (over) {
      land(target?.querySelector("[data-mail-icon]"));
      onDrop(held.ids, over);
    } else land(rowOf(held.ids[0]), true);
    setHeld(undefined);
  });

  useEffect(() => {
    if (!press) return;
    let moved = false;
    function move(event: PointerEvent) {
      point.current = { x: event.clientX, y: event.clientY };
      if (!moved) {
        if (Math.hypot(event.clientX - press!.x, event.clientY - press!.y) < 5) return;
        moved = true;
        wasDrag.current = true;
        lift(press!.id);
      }
      place();
      look();
    }
    function end(event: Event) {
      if (event.type === "blur" && !moved) return;
      if (moved) drop(event.type !== "pointerup");
      setPress(undefined);
    }
    function key(event: KeyboardEvent) {
      if (event.key !== "Escape" || !moved) return;
      event.preventDefault();
      event.stopPropagation();
      end(event);
    }
    const controller = new AbortController();
    const { signal } = controller;
    addEventListener("pointermove", move, { signal });
    addEventListener("pointerup", end, { signal });
    addEventListener("pointercancel", end, { signal });
    addEventListener("blur", end, { signal });
    addEventListener("keydown", key, { capture: true, signal });
    return () => controller.abort();
  }, [press]);

  return {
    held,
    hand,
    /** For the pointerdown on a message. */
    press(event: ReactPointerEvent, id: string) {
      wasDrag.current = false;
      if (event.button || event.pointerType === "touch") return;
      point.current = { x: event.clientX, y: event.clientY };
      setPress({ id, x: event.clientX, y: event.clientY });
    },
    /** The browser sends a click after a drag. It means nothing. A click made by a key (detail 0) always counts. */
    wasDrag: (click: ReactMouseEvent) => click.detail > 0 && wasDrag.current,
  };
}

/** What people carry, next to the pointer. */
export function MailHand({ hand, children }: { hand: RefObject<HTMLDivElement | null>; children: ReactNode }) {
  return createPortal(
    <div ref={hand} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-50">
      <div className="mt-2 ml-3 flex max-w-64 items-center gap-2 rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) py-1.5 pr-3 pl-1.5 text-sm font-medium text-popover-foreground transition-[scale,opacity] duration-150 motion-reduce:transition-none starting:scale-90 starting:opacity-0">{children}</div>
    </div>,
    document.body,
  );
}
