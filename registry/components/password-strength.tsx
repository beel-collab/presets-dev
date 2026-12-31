"use client";

import { type ComponentProps, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { CopyButton } from "@/components/presets/copy-button";
import { checkPassword } from "@/components/presets/password-strength-check";
import { suggestPassword } from "@/components/presets/password-strength-suggest";
import { cn } from "@/lib/utils";

export interface PasswordStrengthProps extends Omit<ComponentProps<"div">, "children"> {
  password: string;
  /** Things other people know, such as the name and email. A password with them is weak. */
  avoid?: string[];
  /** Shows what makes a password hard to guess, and ticks off what this one has. It takes the place of the tip. */
  checklist?: boolean;
  /** Shows a button that suggests a password. Called when people take it. Put it in your field. */
  onSuggest?: (password: string) => void;
}

const levels = [
  { name: "Weak", bar: "bg-destructive", text: "text-red-ink" },
  { name: "Fair", bar: "bg-chart-2", text: "text-orange-ink" },
  { name: "Good", bar: "bg-warning", text: "text-yellow-ink" },
  { name: "Strong", bar: "bg-success", text: "text-green-ink" },
];
const ease = "ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

export function PasswordStrength({ password, avoid, checklist = false, onSuggest, className, ...props }: PasswordStrengthProps) {
  const { level, tip, checks } = checkPassword(password, avoid);
  const { name, bar, text } = password ? levels[level] : { name: "", bar: "", text: "" };
  const message = password ? `Password strength: ${name.toLowerCase()}. ${tip}` : "";
  const [said, setSaid] = useState("");

  // Reading out every key would talk over the typing, so it waits for a pause.
  useEffect(() => {
    const timer = setTimeout(() => setSaid(message), 900);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <div data-slot="password-strength" className={cn("w-full text-sm", className)} {...props}>
      <div aria-hidden="true" className="flex h-5 items-center gap-3">
        <span className="grid flex-1 grid-cols-4 gap-1">
          {levels.map((each, index) => (
            <span key={each.name} className="h-1.5 overflow-hidden rounded-full bg-secondary">
              <span className={cn("block h-full origin-left transition-[scale,background-color] duration-300", ease, bar, (!password || index > level) && "scale-x-0")} />
            </span>
          ))}
        </span>
        <span className={cn("w-12 text-right font-medium", text)}>{name}</span>
      </div>
      {checklist ? (
        <ul aria-label="What makes a password strong" className="mt-2 grid gap-1.5 text-xs">
          {checks.map(({ text, done }) => (
            <li key={text} className={cn("flex gap-2 transition-colors duration-200 motion-reduce:transition-none", !done && "text-muted-foreground")}>
              <Mark done={done} />
              <span className="sr-only">{done ? "Done: " : "Not yet: "}</span>
              <span className="text-pretty">{text}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p aria-hidden="true" className="mt-1 text-xs text-muted-foreground">
          {tip}
        </p>
      )}
      {onSuggest && <Suggestion password={password} onTake={onSuggest} />}
      <p role="status" className="sr-only">
        {said}
      </p>
    </div>
  );
}

function Mark({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mt-[0.0938rem] grid size-4 shrink-0 place-items-center rounded-full border text-background transition-colors duration-200 motion-reduce:transition-none",
        done ? "border-success bg-success" : "border-input",
      )}
    >
      <svg viewBox="0 0 16 16" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 8.5 3.5 3.5L13 4.5" pathLength={1} strokeDasharray="1 2" strokeDashoffset={done ? 0 : 1} className={cn("transition-[stroke-dashoffset] duration-300", ease)} />
      </svg>
    </span>
  );
}

function Suggestion({ password, onTake }: { password: string; onTake: (password: string) => void }) {
  const id = useId();
  const [idea, setIdea] = useState("");
  const take = useRef<HTMLButtonElement>(null);
  const isTaken = idea === password;

  // The button that opened this is gone, so the focus goes on to the next one.
  const isOpen = idea !== "";
  useEffect(() => {
    if (isOpen) take.current?.focus();
  }, [isOpen]);

  if (!isOpen) {
    return (
      <Button variant="outline" size="sm" className="mt-3" onClick={() => setIdea(suggestPassword())}>
        Suggest one
      </Button>
    );
  }
  return (
    <div
      role="group"
      aria-label="Suggested password"
      className={cn("mt-3 rounded-lg bg-muted p-3 transition-[opacity,translate] duration-200 motion-safe:starting:-translate-y-1 motion-safe:starting:opacity-0", ease)}
    >
      <div className="flex items-start gap-2">
        {/* A long one breaks after a dash. */}
        <p id={id} translate="no" className="min-w-0 flex-1 py-1.5 font-mono text-xs leading-relaxed wrap-anywhere">
          {idea}
        </p>
        <CopyButton value={idea} aria-label="Copy the password" className="size-8" />
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button ref={take} size="sm" disabled={isTaken} focusableWhenDisabled aria-describedby={id} onClick={() => onTake(idea)}>
          {isTaken ? "In the field" : "Use this one"}
        </Button>
        <Button variant="outline" size="sm" onClick={() => setIdea(suggestPassword())}>
          Another one
        </Button>
      </div>
      {isTaken && <p className="mt-2.5 text-xs text-pretty text-muted-foreground">Save it in your password manager, or copy it now.</p>}
    </div>
  );
}
