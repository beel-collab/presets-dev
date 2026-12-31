import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type EmptyPictureKind = "loading" | "error" | "no-results" | "offline" | "all-done" | "not-found";

export interface EmptyPictureProps extends Omit<ComponentProps<"div">, "children"> {
  /** What happened. */
  kind: EmptyPictureKind;
  /** Words from your app inside the picture: the search, the file, the task, the address or what did not load. A gray line stands in for them. */
  text?: string;
}

/** The top of a small window that fades out, as it would look in your app. */
export function EmptyPicture({ kind, text, className, ...props }: EmptyPictureProps) {
  const words = (style?: string) => (text ? <span className={cn("min-w-0 truncate", style)}>{text}</span> : <Line className="w-24" />);
  return (
    <div
      data-slot="empty-picture"
      data-kind={kind}
      aria-hidden="true"
      className={cn("pointer-events-none h-30 w-64 max-w-full overflow-hidden rounded-t-xl border border-b-0 bg-card mask-b-from-30% text-left text-xs text-foreground select-none", className)}
      {...props}
    >
      {/* The rows light up one after the other, as a list that comes in from the top. */}
      {kind === "loading" &&
        ["w-32", "w-24", "w-36"].map((width, index) => (
          <Row key={width}>
            <span className="flex items-center gap-2.5 motion-safe:animate-pulse" style={{ animationDelay: `${index * 200}ms` }}>
              <Line className="size-4 rounded-full" />
              {index === 0 && text ? <span className="min-w-0 truncate text-muted-foreground">{text}</span> : <Line className={width} />}
            </span>
          </Row>
        ))}
      {kind === "error" && (
        <>
          <Row>
            <Icon path="M8 6v3M8 11.5v.01M6.9 2.6 1.6 11.7A1.3 1.3 0 0 0 2.7 13.6h10.6a1.3 1.3 0 0 0 1.1-1.9L9.1 2.6a1.3 1.3 0 0 0-2.2 0Z" className="size-4 text-destructive" />
            {words()}
          </Row>
          {/* The rows that did not come. */}
          {["w-32", "w-24"].map((width) => (
            <Row key={width} quiet>
              <span className="size-4 rounded-full border border-dashed border-muted-foreground/60" />
              <span className={cn("h-2.5 rounded-full border border-dashed border-muted-foreground/60", width)} />
            </Row>
          ))}
        </>
      )}
      {kind === "no-results" && (
        <>
          <Row>
            <Icon path="M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10ZM14 14l-3.5-3.5" />
            <span className="flex min-w-0 items-center gap-0.5">
              {words()}
              <span className="h-3.5 w-px shrink-0 bg-foreground" />
            </span>
          </Row>
          <Row quiet>
            <Line className="w-32" />
          </Row>
          <Row quiet>
            <Line className="w-24" />
          </Row>
        </>
      )}
      {kind === "offline" && (
        <>
          <Row>
            <Icon path="M9 1.5H4.5A1.5 1.5 0 0 0 3 3v10a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 13 13V5.5ZM9 1.5v4h4" />
            {words()}
            <Icon path="M2 2l12 12M4.8 5.3A3.5 3.5 0 0 0 4.5 12.3H11M7 3.7a4 4 0 0 1 4.7 3.2 2.7 2.7 0 0 1 2 4.3" className="ml-auto" />
          </Row>
          <Row quiet>
            <Line className="size-3.5 rounded-sm" />
            <Line className="w-32" />
          </Row>
          <Row quiet>
            <Line className="size-3.5 rounded-sm" />
            <Line className="w-20" />
          </Row>
        </>
      )}
      {kind === "all-done" && (
        <>
          <Row>
            <Check />
            {words("text-muted-foreground line-through")}
          </Row>
          <Row>
            <Check />
            <Line className="w-36" />
          </Row>
          <Row>
            <Check />
            <Line className="w-24" />
          </Row>
        </>
      )}
      {kind === "not-found" && (
        <>
          <Row>
            <span className="flex h-6 min-w-0 flex-1 items-center gap-2 rounded-md bg-muted px-2 text-muted-foreground">
              <Icon path="M4.5 7h7A1.5 1.5 0 0 1 13 8.5v4a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 12.5v-4A1.5 1.5 0 0 1 4.5 7ZM5.5 7V4.5a2.5 2.5 0 0 1 5 0V7" className="size-3" />
              {words()}
            </span>
          </Row>
          <p className="pt-4 text-center text-3xl font-semibold tracking-tight">404</p>
        </>
      )}
    </div>
  );
}

function Row({ quiet, children }: { quiet?: boolean; children: ReactNode }) {
  return <div className={cn("flex h-9 items-center gap-2.5 border-b px-3", quiet && "opacity-60")}>{children}</div>;
}

function Line({ className }: { className?: string }) {
  return <span className={cn("block h-2 shrink-0 rounded-full bg-secondary", className)} />;
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={cn("size-3.5 shrink-0 text-muted-foreground", className)}>
      <path d={path} />
    </svg>
  );
}

function Check() {
  return (
    <span className="grid size-4 shrink-0 place-items-center rounded-full bg-success text-background">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="size-2.5">
        <path d="m3 8.5 3.5 3.5L13 4.5" />
      </svg>
    </span>
  );
}
