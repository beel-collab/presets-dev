"use client";

import { type ComponentProps, type FormEvent, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Input } from "@/components/presets/input";
import { cn } from "@/lib/utils";

export interface PromoDiscount {
  code: string;
  /** What people get, such as "20% off for 3 months". */
  label: string;
  /** What it takes off now, written out, such as "-$48.00". */
  saving?: string;
}

export interface PromoCodeProps extends Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange"> {
  /** The discount that counts now, when you control it. null when there is none. */
  value?: PromoDiscount | null;
  defaultValue?: PromoDiscount | null;
  onValueChange?: (value: PromoDiscount | null) => void;
  /** Checks the code on your server and gives back the discount. Throw an error with words that help when the code does not work. */
  onApply: (code: string, signal: AbortSignal) => Promise<PromoDiscount>;
  /** Takes the discount off on your server. Throw an error when it did not work. */
  onRemove?: (discount: PromoDiscount) => Promise<unknown>;
  /** Shows the field from the start, in place of a quiet button. */
  defaultOpen?: boolean;
}

const failed = "We could not check the code. Try again.";

/** A field for a discount code. It stays small until people ask for it, and turns into a ticket when the code works. */
export function PromoCode({ value: controlled, defaultValue = null, onValueChange, onApply, onRemove, defaultOpen = false, className, ...props }: PromoCodeProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState<PromoDiscount | null>(defaultValue);
  const value = controlled === undefined ? own : controlled;
  const [isOpen, setOpen] = useState(defaultOpen);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  /** Counts the wrong tries, so the field shakes each time. */
  const [tries, setTries] = useState(0);
  const running = useRef<AbortController>(undefined);
  useEffect(() => () => running.current?.abort(), []);

  // What people pressed goes away, so the focus moves to what came in its place.
  const next = useRef<string>(undefined);
  useEffect(() => {
    if (!next.current) return;
    const target = root.current?.querySelector<HTMLElement>(next.current);
    if (!target) return;
    target.focus();
    next.current = undefined;
  });

  function change(to: PromoDiscount | null) {
    setOwn(to);
    onValueChange?.(to);
  }

  async function apply(event: FormEvent) {
    event.preventDefault();
    // A form around this one must not be sent with it.
    event.stopPropagation();
    const clean = code.trim();
    if (busy) return;
    if (!clean) {
      next.current = "input";
      return setProblem("Type a code first.");
    }
    const stopper = new AbortController();
    running.current = stopper;
    setBusy(true);
    setProblem(undefined);
    try {
      const discount = await onApply(clean, stopper.signal);
      if (stopper.signal.aborted) return;
      next.current = "[data-remove]";
      setCode("");
      change(discount);
    } catch (error) {
      if (stopper.signal.aborted) return;
      next.current = "input";
      setProblem((error instanceof Error && error.message) || failed);
      setTries((count) => count + 1);
    }
    setBusy(false);
  }

  async function remove() {
    if (!value || busy) return;
    setBusy(true);
    setProblem(undefined);
    try {
      await onRemove?.(value);
      next.current = "input";
      setOpen(true);
      change(null);
    } catch (error) {
      setProblem((error instanceof Error && error.message) || "We could not remove the code. Try again.");
    }
    setBusy(false);
  }

  return (
    <div ref={root} data-slot="promo-code" className={cn("w-full text-sm", className)} {...props}>
      <style href="promo-code" precedence="default">
        {"@keyframes promo-wrong { 20%, 60% { translate: -4px } 40%, 80% { translate: 4px } }"}
      </style>
      {value ? (
        <div className="flex min-h-14 items-stretch rounded-lg bg-chosen text-chosen-ink transition-[opacity,scale] duration-280 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:scale-96 starting:opacity-0">
          <div className="min-w-0 flex-1 px-4 py-2.5">
            <p className="font-semibold wrap-anywhere">{value.code}</p>
            <p className="text-xs text-pretty">{value.label}</p>
          </div>
          {/* The line where a ticket tears, with a half circle cut out at both ends. */}
          <span aria-hidden="true" className="relative w-px border-s border-dashed border-current/35 before:absolute before:-top-1.5 before:-left-1.5 before:size-3 before:rounded-full before:bg-card after:absolute after:-bottom-1.5 after:-left-1.5 after:size-3 after:rounded-full after:bg-card" />
          <div className="flex shrink-0 items-center gap-1 ps-4 pe-2">
            {value.saving && <span className="font-medium tabular-nums">{value.saving}</span>}
            <button
              type="button"
              data-remove=""
              aria-label={`Remove ${value.code}`}
              aria-disabled={busy || undefined}
              onClick={remove}
              className="grid size-9 cursor-pointer place-items-center rounded-(--radius-button) outline-current transition-[background-color,scale] hover:bg-current/10 focus-visible:outline-2 focus-visible:-outline-offset-2 active:scale-92 aria-disabled:cursor-default aria-disabled:opacity-50 motion-reduce:transition-none"
            >
              <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      ) : isOpen ? (
        <form noValidate onSubmit={apply} className="transition-[opacity,translate] duration-240 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0">
          <label htmlFor={id} className="mb-2 block leading-none font-medium">
            Discount code
          </label>
          <div key={tries} className={cn("flex gap-2", tries > 0 && "motion-safe:animate-[promo-wrong_280ms_ease-out]")}>
            <Input
              id={id}
              value={code}
              onValueChange={(text) => {
                setCode(text);
                setProblem(undefined);
              }}
              readOnly={busy}
              aria-invalid={problem ? true : undefined}
              aria-describedby={problem ? `${id}-problem` : undefined}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              className="uppercase"
            />
            <Button type="submit" variant="secondary" loading={busy}>
              Apply
            </Button>
          </div>
        </form>
      ) : (
        <Button
          variant="link"
          className="px-0"
          onClick={() => {
            next.current = "input";
            setOpen(true);
          }}
        >
          Add a discount code
        </Button>
      )}
      {problem && (
        <p id={`${id}-problem`} className="mt-2 text-xs leading-snug text-pretty text-destructive">
          {problem}
        </p>
      )}
      <span role="status" className="sr-only">
        {busy ? "Checking the code" : (problem ?? (value ? `${value.code} works. ${value.label}` : ""))}
      </span>
    </div>
  );
}
