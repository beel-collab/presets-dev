import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/lib/utils";

// While it works, only opacity and rotation move. At the end the same lines go to their place in the check or the cross.
const styles = `
@keyframes spinner-appear { from { opacity: 0 } }
@keyframes spinner-turn { to { rotate: 360deg } }
@keyframes spinner-wave { 0%, 60%, 100% { opacity: .25 } 25% { opacity: 1 } }
[data-slot=spinner] :is(path, circle, g) { transform-box: view-box; transform-origin: 12px 12px; }
[data-slot=spinner] :is(path, circle) { transition: transform 350ms cubic-bezier(.3, 1.3, .5, 1), stroke-width 200ms, stroke-dasharray 350ms, stroke-dashoffset 350ms cubic-bezier(.16, 1, .3, 1), opacity 200ms; }
[data-slot=spinner][data-status=working] { animation: spinner-appear 250ms var(--spinner-delay) backwards; }
[data-slot=spinner][data-status=idle] { opacity: 0; }
[data-slot=spinner] [data-turn] { animation: spinner-turn 900ms linear infinite; }
[data-slot=spinner]:not([data-status=working]) [data-turn] { animation-play-state: paused; }
[data-slot=spinner][data-status=working] [data-wave] { animation: spinner-wave 1.2s var(--wave) infinite; }
@media (prefers-reduced-motion: reduce) {
  [data-slot=spinner] * { transition: none !important; }
  [data-slot=spinner] [data-turn] { animation-duration: 3s; }
  [data-slot=spinner][data-status=working] [data-wave] { animation-duration: 2.4s; }
}
`;

export interface SpinnerProps extends Omit<ComponentProps<"span">, "children"> {
  /** Idle keeps the space and shows nothing. */
  status?: "idle" | "working" | "done" | "error";
  variant?: "ring" | "dots" | "bars";
  /** Milliseconds before it shows, so fast work shows nothing. */
  delay?: number;
  /** What screen readers say for each status. */
  labels?: { working?: string; done?: string; error?: string };
}

type Status = NonNullable<SpinnerProps["status"]>;

/** The lines of the check and the cross. They draw themselves when the work ends. */
function Result({ status, check, cross }: { status: Status; check: string; cross: string }) {
  return Object.entries({ done: check, error: cross }).map(([name, path]) => (
    <path
      key={name}
      d={path}
      pathLength={1}
      strokeDasharray="1 2"
      strokeDashoffset={status === name ? 0 : 1}
      opacity={status === name ? 1 : 0}
      style={{ transitionDelay: status === name ? "150ms" : undefined }}
    />
  ));
}

function Ring({ status }: { status: Status }) {
  const ended = status === "done" || status === "error";
  return (
    <>
      <circle cx="12" cy="12" r="10" opacity="0.2" />
      <g data-turn="">
        <circle cx="12" cy="12" r="10" pathLength={100} strokeDasharray="100 200" strokeDashoffset={ended ? 0 : 72} />
      </g>
      <Result status={status} check="m7.5 12.5 3 3 6-6.5" cross="m9 9 6 6M15 9l-6 6" />
    </>
  );
}

type Place = [x: number, y: number, turn: number, length: number];
// Where each of the three lines starts, how far it turns and how long it is. A dot is a line with no length.
const places: Record<"dots" | "bars", Record<Exclude<Status, "idle">, Place[]>> = {
  dots: {
    working: [[4, 12, 0, 0], [12, 12, 0, 0], [20, 12, 0, 0]],
    done: [[5.5, 12.5, 0, 0], [10, 17, 0, 0], [19, 7, 0, 0]],
    error: [[7, 7, 0, 0], [12, 12, 0, 0], [17, 7, 0, 0]],
  },
  bars: {
    working: [[5, 5, 0, 14], [12, 5, 0, 14], [19, 5, 0, 14]],
    done: [[5.5, 12.5, -45, 6.36], [10, 17, 0, 0], [19, 7, 42, 13.45]],
    error: [[7, 7, -45, 14.14], [12, 12, 0, 0], [17, 7, 45, 14.14]],
  },
};

function Parts({ status, kind }: { status: Status; kind: "dots" | "bars" }) {
  const now = status === "idle" ? "working" : status;
  return (
    <>
      {places[kind][now].map(([x, y, turn, length], index) => (
        <g key={index} data-wave="" style={{ "--wave": `${(index - 3) * 0.16}s` } as CSSProperties}>
          <path
            d="M12 12v15"
            strokeDasharray={`${Math.max(length, 0.01)} 100`}
            style={{ transform: `translate(${x - 12}px, ${y - 12}px) rotate(${turn}deg)`, strokeWidth: kind === "dots" && now === "working" ? 5 : undefined }}
          />
        </g>
      ))}
      {kind === "dots" && <Result status={status} check="M5.5 12.5 10 17 19 7" cross="m7 7 10 10M17 7 7 17" />}
    </>
  );
}

export function Spinner({ status = "working", variant = "ring", delay = 300, labels, className, style, ...props }: SpinnerProps) {
  const text = { idle: "", working: labels?.working ?? "Loading", done: labels?.done ?? "Done", error: labels?.error ?? "Failed" }[status];
  return (
    <span
      data-slot="spinner"
      data-status={status}
      role="status"
      className={cn("inline-block size-5 shrink-0 align-middle", status === "done" && "text-success", status === "error" && "text-destructive", className)}
      style={{ "--spinner-delay": `${delay}ms`, ...style } as CSSProperties}
      {...props}
    >
      <style href="presets-spinner" precedence="default">
        {styles}
      </style>
      <svg viewBox="0 0 24 24" className="size-full overflow-visible" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {variant === "ring" ? <Ring status={status} /> : <Parts status={status} kind={variant} />}
      </svg>
      <span className="sr-only">{text}</span>
    </span>
  );
}
