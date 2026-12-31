import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

// Two bites at the ends of the seam and small holes along it are really cut out, so any page shows through.
// Each part has half of every hole. Together they make round ones, and torn apart each has the edge of real paper.
const styles = `
[data-slot=ticket-main], [data-slot=ticket-stub] {
  --bite: 0.625rem;
  --hole: 2px;
  --a: 0% 100%; --b: 100% 100%; --side: 50% 100%; --grid: 0.625rem 100%; --run: round no-repeat;
  mask: radial-gradient(circle at var(--a), transparent var(--bite), black calc(var(--bite) + 0.5px)),
    radial-gradient(circle at var(--b), transparent var(--bite), black calc(var(--bite) + 0.5px)),
    radial-gradient(circle at var(--side), transparent var(--hole), black calc(var(--hole) + 0.5px)) 0 0 / var(--grid) var(--run);
  mask-composite: intersect;
}
[data-slot=ticket-stub] { --a: 0% 0%; --b: 100% 0%; --side: 50% 0%; }
@container ticket (min-width: 32rem) {
  [data-slot=ticket-main] { --a: 100% 0%; --b: 100% 100%; --side: 100% 50%; --grid: 100% 0.625rem; --run: no-repeat round; }
  [data-slot=ticket-stub] { --a: 0% 0%; --b: 0% 100%; --side: 0% 50%; --grid: 100% 0.625rem; --run: no-repeat round; }
  [data-slot=ticket-main]:dir(rtl) { --a: 0% 0%; --b: 0% 100%; --side: 0% 50%; }
  [data-slot=ticket-stub]:dir(rtl) { --a: 100% 0%; --b: 100% 100%; --side: 100% 50%; }
}
`;

/** A ticket, a pass or a coupon with a part to tear off. Put TicketMain and TicketStub in it. */
export function Ticket({ className, children, ...props }: ComponentProps<"article">) {
  return (
    <article data-slot="ticket" className={cn("@container/ticket w-full text-sm drop-shadow-md print:drop-shadow-none print:break-inside-avoid print:[print-color-adjust:exact]", className)} {...props}>
      <style href="presets-ticket" precedence="default">
        {styles}
      </style>
      {/* This line follows the cut edge, which a border cannot do. Below 1px, Safari does not draw it. */}
      <div className="flex flex-col [filter:drop-shadow(0_0_1px_color-mix(in_oklab,var(--foreground)_38%,transparent))] @lg/ticket:flex-row">
        {children}
      </div>
    </article>
  );
}

/** The large part, which people keep. */
export function TicketMain({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="ticket-main"
      className={cn("min-w-0 flex-1 overflow-hidden rounded-t-2xl bg-card p-6 text-card-foreground @lg/ticket:rounded-s-2xl @lg/ticket:rounded-e-none", className)}
      {...props}
    />
  );
}

export interface TicketStubProps extends ComponentProps<"div"> {
  /** The stub comes off, with a stamp on it, and what is on it is too faint to scan. */
  used?: boolean;
  /** The word on the stamp, such as "Used" or "Checked in". */
  usedLabel?: string;
}

/** The part to tear off, usually with the code. */
export function TicketStub({ used = false, usedLabel = "Used", className, children, ...props }: TicketStubProps) {
  return (
    <div
      data-slot="ticket-stub"
      data-used={used || undefined}
      className={cn(
        // The parts overlap a little, or a thin line shows between them on some screens.
        "relative -mt-px flex shrink-0 rounded-b-2xl bg-card p-6 text-card-foreground @lg/ticket:-ms-px @lg/ticket:mt-0 @lg/ticket:w-48 @lg/ticket:rounded-s-none @lg/ticket:rounded-e-2xl",
        "transition-[translate,rotate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        "data-used:translate-y-3 data-used:rotate-1 @lg/ticket:data-used:translate-x-3 @lg/ticket:data-used:translate-y-1 @lg/ticket:data-used:rotate-2 rtl:@lg/ticket:data-used:-translate-x-3 rtl:@lg/ticket:data-used:-rotate-2",
        className,
      )}
      {...props}
    >
      <div className={cn("flex min-w-0 flex-1 flex-col items-center justify-center gap-3 text-center transition-opacity duration-300 motion-reduce:transition-none", used && "opacity-20")}>{children}</div>
      {used && (
        <p className="absolute inset-0 grid place-items-center transition-[opacity,scale] delay-100 duration-200 ease-out motion-reduce:transition-none starting:scale-150 starting:opacity-0">
          <span className="-rotate-12 rounded-lg border-3 border-foreground bg-card px-3 py-1 text-lg font-bold text-foreground">{usedLabel}</span>
        </p>
      )}
    </div>
  );
}

export interface TicketFieldsProps extends ComponentProps<"dl"> {
  /** What is on the ticket, such as { label: "Seat", value: "12" }. */
  fields: { label: string; value: ReactNode }[];
}

/** Small labels with their values, as many beside each other as fit. */
export function TicketFields({ fields, className, ...props }: TicketFieldsProps) {
  return (
    <dl data-slot="ticket-fields" className={cn("flex flex-wrap gap-x-8 gap-y-3", className)} {...props}>
      {fields.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 font-medium wrap-anywhere tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
