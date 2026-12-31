import { type ReactNode, useId } from "react";
import { buttonVariants } from "@/components/presets/button-variants";
import { cn } from "@/lib/utils";

export interface CtaProps {
  /** One sentence that says what people do next. */
  title: string;
  /** What it costs or what they need. One or two short sentences. */
  text?: ReactNode;
  /** The main link. Its label says what comes next, such as "Start for free". */
  action: { label: string; href: string };
  /** A quieter second way, such as talking to somebody. */
  second?: { label: string; href: string };
  /** "centered" is a quiet box, "split" has words and a picture side by side, "banner" is one low row. */
  layout?: "centered" | "split" | "banner";
  /** For split: a photo or a picture of your app. It fills its half. */
  picture?: ReactNode;
}

const link = "inline-flex min-h-11 items-center rounded-(--radius-button) font-medium underline decoration-current/35 underline-offset-4 outline-ring hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2";

/** One clear next step. */
export function Cta({ title, text, action, second, layout = "centered", picture }: CtaProps) {
  const titleId = useId();
  const words = {
    centered: { box: "flex flex-col items-center rounded-2xl bg-muted px-6 py-16 text-center @3xl:py-24", title: "max-w-2xl text-4xl @3xl:text-5xl @3xl:leading-[1.1]", links: "mt-8 justify-center" },
    split: { box: "grid overflow-hidden rounded-2xl bg-card text-card-foreground shadow-(--shadow-box) @3xl:grid-cols-2", title: "text-3xl @3xl:text-[2.625rem] @3xl:leading-[1.15]", links: "mt-8" },
    banner: { box: "flex flex-col gap-6 border-y py-8 @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:gap-12 @3xl:py-10", title: "text-2xl @3xl:text-3xl", links: "shrink-0" },
  }[layout];

  const heading = (
    <>
      <h2 id={titleId} className={cn("font-semibold tracking-tight text-balance", words.title)}>{title}</h2>
      {text && <p className={cn("text-balance text-muted-foreground", layout === "banner" ? "mt-1.5 text-base" : "mt-4 max-w-lg text-lg")}>{text}</p>}
    </>
  );
  const links = (
    <div className={cn("flex flex-wrap items-center gap-x-6 gap-y-3", words.links)}>
      <a href={action.href} className={buttonVariants({ size: "lg" })}>
        {action.label}
      </a>
      {second && (
        <a href={second.href} className={link}>
          {second.label}
        </a>
      )}
    </div>
  );

  return (
    <section aria-labelledby={titleId} data-layout={layout} className={cn("@container w-full px-4", layout === "banner" ? "py-10" : "py-16 @3xl:py-20")}>
      <div className={cn("mx-auto max-w-6xl", words.box)}>
        {layout === "centered" && (
          <>
            {heading}
            {links}
          </>
        )}
        {layout === "split" && (
          <>
            <div className="flex flex-col justify-center px-6 py-10 @3xl:px-12 @3xl:py-16">
              {heading}
              {links}
            </div>
            <div className="min-h-56 overflow-hidden bg-muted @3xl:min-h-96 [&>img]:size-full [&>img]:object-cover">{picture}</div>
          </>
        )}
        {layout === "banner" && (
          <>
            <div>{heading}</div>
            {links}
          </>
        )}
      </div>
    </section>
  );
}
