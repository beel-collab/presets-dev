"use client";

import { type ComponentProps, Fragment, useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export interface KbdProps extends Omit<ComponentProps<"kbd">, "children"> {
  /** Keys joined with +, such as "mod+k". "mod" is ⌘ on a Mac and Ctrl elsewhere. A space means one after the other: "g i". */
  keys: string;
  size?: "default" | "lg";
  /** Presses the drawn key while the real one is held down. */
  live?: boolean;
}

const icons = {
  command: "M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3",
  shift: "M12 4 4 12.5h4.5V20h7v-7.5H20z",
  option: "M3 6h6l6 12h6M15 6h6",
  control: "m6 14 6-7 6 7",
  enter: "M20 5v6a3 3 0 0 1-3 3H4m5-5-5 5 5 5",
  backspace: "M20 5H9l-6 7 6 7h11a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1Zm-9 4.5 5 5m0-5-5 5",
  tab: "M3 12h13m-5-5 5 5-5 5M21 6v12",
  up: "M12 19V5m-6 6 6-6 6 6",
  down: "M12 5v14m-6-6 6 6 6-6",
  left: "M19 12H5m6-6-6 6 6 6",
  right: "M5 12h14m-6-6 6 6-6 6",
};

interface Key {
  /** What screen readers say. */
  name: string;
  /** What is on the key when it has no icon. */
  text?: string;
  icon?: keyof typeof icons;
}

const everywhere: Record<string, Key> = {
  enter: { name: "Enter", icon: "enter" },
  backspace: { name: "Backspace", icon: "backspace" },
  up: { name: "Up arrow", icon: "up" },
  down: { name: "Down arrow", icon: "down" },
  left: { name: "Left arrow", icon: "left" },
  right: { name: "Right arrow", icon: "right" },
  esc: { name: "Escape", text: "Esc" },
  space: { name: "Space", text: "Space" },
  plus: { name: "Plus", text: "+" },
};
const mac: Record<string, Key> = {
  ...everywhere,
  mod: { name: "Command", icon: "command" },
  meta: { name: "Command", icon: "command" },
  ctrl: { name: "Control", icon: "control" },
  alt: { name: "Option", icon: "option" },
  shift: { name: "Shift", icon: "shift" },
  tab: { name: "Tab", icon: "tab" },
};
const other: Record<string, Key> = {
  ...everywhere,
  mod: { name: "Control", text: "Ctrl" },
  meta: { name: "Windows", text: "Win" },
  ctrl: { name: "Control", text: "Ctrl" },
  alt: { name: "Alt", text: "Alt" },
  shift: { name: "Shift", text: "Shift" },
  tab: { name: "Tab", text: "Tab" },
};

/** The name in `keys` for the names browsers use. */
const pressedNames: Record<string, string> = {
  control: "ctrl", escape: "esc", " ": "space", "+": "plus",
  arrowup: "up", arrowdown: "down", arrowleft: "left", arrowright: "right",
};

const never = () => () => {};
/** Undefined on the server and in the first render, because only the browser knows. */
function useIsMac() {
  return useSyncExternalStore<boolean | undefined>(
    never,
    () => /mac|iphone|ipad/i.test(navigator.platform),
    () => undefined,
  );
}

/** "mod++" is the Command key and the plus key. */
const splitKeys = (step: string) => (step.match(/\+$|[^+]+/g) ?? []).filter((id, index, { length }) => id !== "+" || length === 1 || step.endsWith("++"));

/** The keys that are down right now, as one string so nothing is drawn again when it stays the same. */
function usePressed(keys: string, live: boolean, isMac?: boolean) {
  const [pressed, setPressed] = useState("");

  useEffect(() => {
    if (!live) return;
    const ours = new Set(keys.split(" ").flatMap(splitKeys));
    const down = new Set<string>();
    const show = () => setPressed([...down].join(" "));
    function change(event: KeyboardEvent) {
      const key = pressedNames[event.key.toLowerCase()] ?? event.key.toLowerCase();
      // Option and Shift can change the letter, so the place of the key counts too.
      const names = [key, event.code.replace(/^(Key|Digit)/, "").toLowerCase()];
      if (key === (isMac ? "meta" : "ctrl")) names.push("mod");
      for (const name of names.filter((name) => ours.has(name))) {
        if (event.type === "keydown") down.add(name);
        else down.delete(name);
      }
      // A Mac does not say when other keys go up while Command is held.
      if (event.type === "keyup" && key === "meta") down.clear();
      show();
    }
    function clear() {
      down.clear();
      show();
    }
    window.addEventListener("keydown", change, true);
    window.addEventListener("keyup", change, true);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", change, true);
      window.removeEventListener("keyup", change, true);
      window.removeEventListener("blur", clear);
    };
  }, [keys, live, isMac]);

  return live ? pressed.split(" ") : [];
}

export function Kbd({ keys, size = "default", live = false, className, ...props }: KbdProps) {
  const isMac = useIsMac();
  const wanted = keys.toLowerCase();
  const pressed = usePressed(wanted, live, isMac);
  const steps = wanted.split(" ").filter(Boolean).map((step) =>
    splitKeys(step).map((id) => {
      const known = (isMac === false ? other : mac)[id];
      const text = id.length === 1 || /^f\d+$/.test(id) ? id.toUpperCase() : id[0].toUpperCase() + id.slice(1);
      return { id, ...(known ?? { name: text, text }) };
    }),
  );
  const spoken = steps
    .map((step) => step.map(({ id, name }) => (id === "mod" && isMac === undefined ? "Command or Control" : name)).join(" "))
    .join(", then ");

  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex items-center align-middle font-sans font-medium whitespace-nowrap select-none",
        size === "lg" ? "gap-1.5 text-sm" : "gap-0.75 text-xs",
        className,
      )}
      {...props}
    >
      <span className="sr-only">{spoken}</span>
      {steps.map((step, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <span aria-hidden="true" className="px-0.5 font-normal opacity-80">
              then
            </span>
          )}
          {step.map(({ id, text, icon }) => (
            <span
              key={id}
              aria-hidden="true"
              data-pressed={pressed.includes(id) || undefined}
              className={cn(
                // Everything is a share of the text color, so keys fit on any background.
                "inline-flex items-center justify-center border border-current/20 bg-current/5 leading-none",
                "shadow-[inset_0_-1.5px_0_color-mix(in_oklab,currentColor_16%,transparent)]",
                "transition-[translate,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                "data-pressed:translate-y-px data-pressed:bg-current/20 data-pressed:shadow-none data-pressed:duration-50",
                size === "lg" ? "h-8 min-w-8 rounded-md px-1.75 pb-px" : "h-5 min-w-5 rounded-[5px] px-0.75 pb-px",
              )}
            >
              <span className={cn("transition-opacity motion-reduce:transition-none", id === "mod" && isMac === undefined && "opacity-0")}>
                {icon ? (
                  <svg
                    viewBox="0 0 24 24"
                    className={size === "lg" ? "size-4" : "size-3"}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={icons[icon]} />
                  </svg>
                ) : (
                  text
                )}
              </span>
            </span>
          ))}
        </Fragment>
      ))}
    </kbd>
  );
}
