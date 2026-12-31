"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { findCart, flightEvent, fly } from "@/components/presets/add-to-cart-fly";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { Button, type ButtonProps } from "@/components/presets/button";
import { Popover, PopoverContent } from "@/components/presets/popover";
import { cn } from "@/lib/utils";

export interface AddToCartProps extends Omit<ButtonProps, "onClick" | "loading"> {
  /** The name of the product, for screen readers. */
  name: string;
  /** Puts one in the cart. Throw an Error with a readable message when that fails. */
  onAdd: () => unknown;
  /** Takes that one out again. */
  onUndo: () => unknown;
  /** How long people can undo it, in milliseconds. The time stands still while they point at it or have focus on it. */
  undoFor?: number;
  words?: { added?: string; undo?: string };
}

/** Adds a product, sends its picture to the cart, and offers a way back for a few seconds. */
export function AddToCart({ name, onAdd, onUndo, undoFor = 5000, words, className, size, variant, children = "Add to cart", ref, ...props }: AddToCartProps) {
  const button = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => button.current!, []);
  const undoButton = useRef<HTMLButtonElement>(null);
  const [added, setAdded] = useState(0);
  const [held, setHeld] = useState(false);
  const [message, setMessage] = useState("");
  const [problem, setProblem] = useState("");
  const isOpen = added > 0;

  useEffect(() => {
    if (!added || held) return;
    const timer = setTimeout(() => {
      setAdded(0);
      setMessage("");
    }, undoFor);
    return () => clearTimeout(timer);
  }, [added, held, undoFor]);

  async function send(back: boolean) {
    const start = button.current;
    const cart = start && findCart(start);
    const picture = start?.closest("[data-product]")?.querySelector("img") ?? start;
    if (!cart || !picture) return;
    if (back) return fly(picture, picture, cart, true);
    cart.dispatchEvent(new CustomEvent(flightEvent, { detail: 1 }));
    await fly(picture, picture, cart);
    cart.dispatchEvent(new CustomEvent(flightEvent, { detail: -1 }));
  }

  function takeOne() {
    // The undo button is about to go, so focus goes back to the button beside it.
    if (added === 1 && document.activeElement === undoButton.current) button.current?.focus();
    setAdded((count) => Math.max(count - 1, 0));
  }

  async function run(action: () => unknown, back: boolean) {
    setProblem("");
    if (back) takeOne();
    else setAdded((count) => count + 1);
    setMessage(back ? `${name} is out of the cart again` : `${name} is in the cart`);
    send(back);
    try {
      await action();
    } catch (error) {
      setAdded((count) => Math.max(count + (back ? 1 : -1), 0));
      setMessage("");
      setProblem((error instanceof Error && error.name === "Error" && error.message) || "That did not work.");
      send(!back);
    }
  }

  return (
    <>
      <div
        data-slot="add-to-cart"
        data-added={isOpen || undefined}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={(event) => event.target.matches(":focus-visible") && setHeld(true)}
        onBlur={() => setHeld(false)}
        className={cn(
          "group/add grid grid-cols-[minmax(0,1fr)_0fr] transition-[grid-template-columns] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] data-added:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] motion-reduce:transition-none",
          className,
        )}
      >
        <Button ref={button} size={size} variant={variant} aria-label={`${typeof children === "string" ? children : "Add to cart"}: ${name}`} onClick={() => run(onAdd, false)} className="w-full min-w-0 px-2" {...props}>
          <span className="grid *:[grid-area:1/1]">
            <span aria-hidden={isOpen} className={cn("inline-flex items-center justify-center gap-2 transition-[opacity,translate] duration-200 motion-reduce:transition-none", isOpen && "-translate-y-2 opacity-0 duration-100")}>
              {children}
            </span>
            <span aria-hidden={!isOpen} className={cn("inline-flex items-center justify-center gap-1.5 transition-[opacity,translate] duration-200 motion-reduce:transition-none", !isOpen && "translate-y-2 opacity-0 duration-100")}>
              <Icon path="M5 12.5 10 17.5 19.5 7" />
              {added > 1 && <span className="tabular-nums">{added}</span>}
              {words?.added ?? "Added"}
            </span>
          </span>
        </Button>
        <div inert={!isOpen} className="-m-1 min-w-0 overflow-hidden p-1 opacity-0 transition-[opacity,visibility] duration-200 group-not-data-added/add:invisible group-data-added/add:opacity-100 motion-reduce:transition-none">
          <Button ref={undoButton} size={size} variant="secondary" aria-label={`${words?.undo ?? "Undo"}: ${name}`} onClick={() => run(onUndo, true)} className="ms-1.5 w-[calc(100%-0.375rem)] min-w-0 px-2">
            {words?.undo ?? "Undo"}
          </Button>
        </div>
      </div>
      <span role="status" className="sr-only">
        {message}
      </span>
      <Popover open={problem !== ""} onOpenChange={(open) => !open && setProblem("")}>
        <PopoverContent role="alert" side="top" anchor={button} initialFocus={false} finalFocus={false} className="w-fit max-w-64 px-3 py-2 text-pretty">
          {problem}
        </PopoverContent>
      </Popover>
    </>
  );
}

export interface CartButtonProps extends Omit<ButtonProps, "children"> {
  /** How many things are in the cart. */
  count: number;
  label?: string;
}

/** The cart in the bar at the top. Its number changes when the picture arrives. */
export function CartButton({ count, label = "Cart", className, ref, ...props }: CartButtonProps) {
  const root = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const [flying, setFlying] = useState(0);
  const [settled, setSettled] = useState(count);
  if (flying === 0 && settled !== count) setSettled(count);
  // While pictures are on their way, the number only counts the ones that have arrived.
  const shown = flying ? Math.max(Math.min(settled, count), count - flying) : count;

  useEffect(() => {
    const cart = root.current!;
    function follow(event: Event) {
      const change = (event as CustomEvent<number>).detail;
      setFlying((now) => Math.max(now + change, 0));
      if (change < 0 && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        cart.animate({ scale: [1, 1.12, 1] }, { duration: 260, easing: "ease-out" });
    }
    cart.addEventListener(flightEvent, follow);
    return () => cart.removeEventListener(flightEvent, follow);
  }, []);

  return (
    <Button ref={root} variant="secondary" size="icon" className={cn("size-9 pointer-coarse:size-10 rounded-full", className)} {...props} data-slot="cart-button">
      <Icon path="M5.5 8h13l1 11.2a1.5 1.5 0 0 1-1.5 1.6H6a1.5 1.5 0 0 1-1.5-1.6ZM8.8 10.5V7a3.2 3.2 0 0 1 6.4 0v3.5" className="size-5" />
      <span className="sr-only">
        {label}, {count === 1 ? "1 item" : `${count} items`}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground ring-2 ring-background transition-[scale,opacity] duration-200 motion-reduce:transition-none",
          shown === 0 && "scale-50 opacity-0",
        )}
      >
        {shown > 99 ? "99+" : <AnimatedCounter value={shown} />}
      </span>
    </Button>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={path} />
    </svg>
  );
}
