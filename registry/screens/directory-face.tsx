import type { ReactNode } from "react";
import { Avatar } from "@/components/presets/avatar";
import type { Colleague } from "@/components/presets/directory-people";
import { cn } from "@/lib/utils";

interface DirectoryFaceProps {
  person: Colleague;
  /** A filled dot for people who are at work right now, an open one for the others. */
  isHere: boolean;
  size?: "sm" | "default" | "xl";
}

/** The face of a colleague. It glides to its new place when the page changes. */
export function DirectoryFace({ person, isHere, size = "default" }: DirectoryFaceProps) {
  const isLarge = size === "xl";
  return (
    <span data-face={person.id} aria-hidden="true" className="relative inline-grid shrink-0 rounded-full">
      <Avatar name={person.name} size={size === "sm" ? "sm" : "default"} className={cn(isLarge ? "size-24 text-3xl" : size === "default" && "size-11 text-sm")} />
      <span
        className={cn(
          "absolute rounded-full border-2 ring-2 ring-background",
          isLarge ? "right-1.5 bottom-1.5 size-4 border-[3px]" : size === "sm" ? "right-0 bottom-0 size-2.5" : "right-0 bottom-0 size-3",
          isHere ? "border-success bg-success" : "border-muted-foreground bg-background",
        )}
      />
    </span>
  );
}

interface DirectoryPersonButtonProps {
  person: Colleague;
  isHere: boolean;
  /** Below the name. The job when it is left out. */
  note?: ReactNode;
  onOpen: (id: string, pressed: HTMLElement) => void;
  className?: string;
}

/** A colleague next to the one you look at. Pressing them walks there. */
export function DirectoryPersonButton({ person, isHere, note = person.title, onOpen, className }: DirectoryPersonButtonProps) {
  return (
    <button
      type="button"
      onClick={(event) => onOpen(person.id, event.currentTarget)}
      className={cn("flex min-h-12 min-w-0 cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-left outline-ring transition-colors hover:bg-accent focus-visible:outline-2", className)}
    >
      <DirectoryFace person={person} isHere={isHere} />
      <span data-enter className="grid min-w-0 text-sm">
        <span className="truncate font-medium">{person.name}</span>
        <span className="truncate text-muted-foreground">{note}</span>
      </span>
      <span className="sr-only">{isHere ? "At work now" : "Not at work now"}</span>
    </button>
  );
}

export function DirectoryIcon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("size-4 shrink-0", className)}>
      <path d={path} />
    </svg>
  );
}
