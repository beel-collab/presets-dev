"use client";

import { type ComponentProps, type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { passkeysWork, wasCancelled } from "@/components/presets/sign-in-options-passkey";
import { cn } from "@/lib/utils";

export interface SignInOption {
  id: string;
  name: string;
  icon: ReactNode;
  /** The name inside a sentence, when it is not the same: "a passkey". */
  phrase?: string;
}

const known: Record<"google" | "github" | "passkey", SignInOption> = {
  google: {
    id: "google",
    name: "Google",
    // The mark keeps its own four colors, in light and dark.
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.05-3.71 1.05-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
        <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.97 10.97 0 0 0 2.18 7.06L5.84 9.9C6.71 7.31 9.14 5.38 12 5.38Z" />
      </svg>
    ),
  },
  github: {
    id: "github",
    name: "GitHub",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.08 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3" />
      </svg>
    ),
  },
  passkey: {
    id: "passkey",
    name: "Passkey",
    phrase: "a passkey",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 20.5a7 7 0 0 1 9.5-6.5M17.5 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM17.5 15.5V22l2.5-2" />
      </svg>
    ),
  },
};

const never = () => () => {};

export interface SignInOptionsProps extends Omit<ComponentProps<"div">, "onSelect"> {
  /** What to show, in this order. Add your own as { id, name, icon }. A passkey hides itself in browsers that have none. */
  options?: (keyof typeof known | SignInOption)[];
  /** Starts it. Return a message to show an error, or null. Throw what a cancelled passkey or popup throws, and only a calm note shows. */
  onSelect: (id: string) => Promise<string | null>;
  /** The words before the names, such as "Sign up with". */
  action?: string;
  /** Row has short names side by side. List has one wide button for each, with the whole sentence. */
  layout?: "row" | "list";
  /** Where the email form is. The "or" line goes on that side. */
  form?: "above" | "below" | "none";
  /** True while the email form is sending. */
  disabled?: boolean;
  /** Tells the page to hold its own form while one of these is busy. */
  onPendingChange?: (pending: boolean) => void;
}

/** Other ways to sign in or up, next to an email form. */
export function SignInOptions({
  options = ["google", "github", "passkey"],
  onSelect,
  action = "Sign in with",
  layout = "row",
  form = "above",
  disabled = false,
  onPendingChange,
  className,
  ...props
}: SignInOptionsProps) {
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; calm?: boolean } | null>(null);
  // The server cannot know, so it shows the passkey. That is right for almost everyone.
  const passkeys = useSyncExternalStore(never, passkeysWork, () => true);
  const shown = options.map((option) => (typeof option === "string" ? known[option] : option)).filter(({ id }) => id !== "passkey" || passkeys);

  // People went on with the form, so an old message is over.
  if (disabled && message) setMessage(null);

  useEffect(() => {
    // Back from Google with the back button: the browser shows the page as it was, still waiting.
    function comeBack(event: PageTransitionEvent) {
      if (!event.persisted) return;
      setPending(null);
      onPendingChange?.(false);
    }
    window.addEventListener("pageshow", comeBack);
    return () => window.removeEventListener("pageshow", comeBack);
  }, [onPendingChange]);

  async function select(id: string) {
    setPending(id);
    setMessage(null);
    onPendingChange?.(true);
    try {
      const problem = await onSelect(id);
      setMessage(problem ? { text: problem } : null);
    } catch (error) {
      setMessage(wasCancelled(error) ? { text: "Cancelled. Try again, or use another way.", calm: true } : { text: "That didn’t work. Check your connection and try again." });
    } finally {
      setPending(null);
      onPendingChange?.(false);
    }
  }

  if (shown.length === 0) return null;
  const row = layout === "row";

  return (
    <div data-slot="sign-in-options" role="group" aria-label={action} className={cn("flex w-full flex-col gap-4 text-sm", className)} {...props}>
      {/* The group has the same name, so screen readers skip this line. */}
      {form === "above" && <Line aria-hidden="true">{row ? `or ${action[0].toLowerCase()}${action.slice(1)}` : "or"}</Line>}
      <div className={cn("flex gap-2", row ? "flex-wrap" : "flex-col")}>
        {shown.map(({ id, name, icon, phrase = name }) => (
          <Button
            key={id}
            variant="secondary"
            loading={pending === id}
            disabled={disabled || pending !== null}
            focusableWhenDisabled
            onClick={() => select(id)}
            // In a row they are equally wide. Without room for that, each takes a line of its own.
            style={row ? { flexBasis: `calc((${shown.length * 6}rem - 100%) * 999)` } : undefined}
            className={cn("h-auto pointer-coarse:min-h-11 min-h-10 py-2 whitespace-normal", "[&_svg]:size-4.5", row ? "max-w-full min-w-fit grow gap-1.5 px-2" : "px-11")}
          >
            {/* In a list the icons stand in one line. */}
            <span className={row ? "contents" : "absolute start-4"}>{icon}</span>
            {row ? name : `${action} ${phrase}`}
          </Button>
        ))}
      </div>
      <div role="alert" className="text-pretty text-destructive empty:sr-only">
        {!message?.calm && message?.text}
      </div>
      <div role="status" className="text-pretty text-muted-foreground empty:sr-only">
        {message?.calm && message.text}
      </div>
      {form === "below" && <Line>or use your email</Line>}
    </div>
  );
}

function Line(props: ComponentProps<"div">) {
  return <div className="flex items-center gap-3 text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border" {...props} />;
}
