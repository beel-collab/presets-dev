import { type ReactNode, useId } from "react";
import { buttonVariants } from "@/components/presets/button-variants";
import { cn } from "@/lib/utils";

export interface HeroLink {
  label: string;
  href: string;
}

export interface HeroProps {
  /** The headline: what you do, and for whom. It is the h1 of the page. */
  title: ReactNode;
  /** One or two sentences below the headline. */
  text?: ReactNode;
  /** The main link. Its label says what comes next, such as "Start for free". */
  action?: HeroLink;
  /** A second, quieter link. */
  second?: HeroLink;
  /** An img, or a picture of your app. Without it, the words stand in the middle. */
  picture?: ReactNode;
  /** Something small below the links, such as "No card needed". */
  children?: ReactNode;
}

// Three soft lights behind the picture. Dark yellow looks brown, so in dark mode that light is purple.
const glow =
  "[--third:var(--yellow-soft)] dark:[--third:var(--purple-soft)] bg-[radial-gradient(circle_at_70%_95%,var(--pink-soft),transparent_45%),radial-gradient(circle_at_100%_35%,var(--blue-soft),transparent_40%),radial-gradient(circle_at_45%_110%,var(--third),transparent_45%)]";

export function Hero({ title, text, action, second, picture, children }: HeroProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="@container w-full px-4 py-4">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl bg-yellow-soft/30 dark:bg-card/60 px-6 pt-14 pb-10 @3xl:px-14 @3xl:py-24">
        <div aria-hidden="true" className={cn("absolute inset-0 -z-10", glow)} />
        <div className={cn("grid items-center gap-14", picture ? "@3xl:grid-cols-2 @5xl:gap-20" : "mx-auto max-w-3xl text-center")}>
          <div>
            <h1 id={titleId} className="text-4xl leading-[1.1] font-semibold tracking-tight text-balance @3xl:text-5xl @5xl:text-6xl @5xl:leading-[1.06]">
              {title}
            </h1>
            {text && <p className={cn("mt-5 max-w-md text-lg text-pretty text-muted-foreground", !picture && "mx-auto max-w-xl text-balance")}>{text}</p>}
            {(action || second) && (
              <div className={cn("mt-8 flex flex-wrap gap-3", !picture && "justify-center")}>
                {action && (
                  <a href={action.href} className={cn(buttonVariants({ size: "lg" }), "@max-md:w-full")}>
                    {action.label}
                  </a>
                )}
                {second && (
                  <a href={second.href} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "bg-card @max-md:w-full")}>
                    {second.label}
                  </a>
                )}
              </div>
            )}
            {children && <div className="mt-5 text-sm text-muted-foreground">{children}</div>}
          </div>
          {picture && <div className="min-w-0 [&>img]:aspect-4/3 [&>img]:w-full [&>img]:rounded-2xl [&>img]:object-cover [&>img]:shadow-xl @3xl:[&>img]:aspect-4/5">{picture}</div>}
        </div>
      </div>
    </section>
  );
}
