"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { IconMorph } from "@/components/presets/icon-morph";
import { cn } from "@/lib/utils";

export interface MarqueeCompany {
  name: string;
  /** Classes that give the name its own look, such as "font-serif italic". */
  look?: string;
  /** The path of a 24 × 24 filled icon, shown before the name. */
  mark?: string;
  /** Shown instead of the mark and the name, such as an <img> with the name as alt text. */
  logo?: ReactNode;
}

export interface LogoMarqueeProps {
  /** Real customers who agreed to be shown, or the tools your app works with. */
  companies: MarqueeCompany[];
  /** The small line above the names. */
  title: string;
  /** A higher number moves the row more slowly. */
  secondsPerName?: number;
}

// Written in CSS, so the row also moves without JavaScript. With reduced motion it is a still list that wraps.
const styles = `
@keyframes logo-marquee { to { translate: -50% 0 } }
@media (prefers-reduced-motion: no-preference) {
  [data-slot=logo-marquee-track] { animation: logo-marquee var(--time) linear infinite; }
}
`;

/** Slows down to a stop and speeds up again, instead of freezing. */
function changeSpeed(animation: Animation, to: number, duration = 450) {
  const from = animation.playbackRate;
  let startedAt: number | undefined;
  let frame = requestAnimationFrame(function draw(now) {
    startedAt ??= now;
    const done = Math.min((now - startedAt) / duration, 1);
    animation.playbackRate = from + (to - from) * done;
    if (done < 1) frame = requestAnimationFrame(draw);
  });
  return () => cancelAnimationFrame(frame);
}

export function LogoMarquee({ companies, title, secondsPerName = 6 }: LogoMarqueeProps) {
  const track = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isHeld, setIsHeld] = useState(false);
  const stands = isPaused || isHeld;

  useEffect(() => {
    // There is no animation with reduced motion.
    const animation = track.current?.getAnimations()[0];
    if (animation && animation.playbackRate !== (stands ? 0 : 1)) return changeSpeed(animation, stands ? 0 : 1);
  }, [stands]);

  if (companies.length === 0) return null;

  return (
    <section aria-labelledby="logo-marquee-title" className="@container w-full px-4 py-12">
      <style href="presets-logo-marquee" precedence="default">
        {styles}
      </style>
      <div className="mx-auto max-w-6xl">
        <div className="flex min-h-9 items-center justify-between gap-4">
          <h2 id="logo-marquee-title" className="text-base font-normal text-pretty text-muted-foreground">
            {title}
          </h2>
          <Button
            variant="secondary"
            size="icon"
            aria-label={isPaused ? "Move the names" : "Stop the names"}
            onClick={() => setIsPaused(!isPaused)}
            className="motion-reduce:hidden pointer-coarse:size-11"
          >
            <IconMorph icon="play" active={!isPaused} />
          </Button>
        </div>
        <div
          onPointerEnter={(event) => event.pointerType === "mouse" && setIsHeld(true)}
          onPointerLeave={() => setIsHeld(false)}
          className="mt-4 py-8"
        >
          <div className="overflow-hidden motion-safe:mask-x-from-65% motion-safe:sm:mask-x-from-85% motion-safe:mask-x-to-100%">
            <div
              ref={track}
              data-slot="logo-marquee-track"
              style={{ "--time": `${companies.length * secondsPerName}s` } as CSSProperties}
              className="flex w-max min-w-full motion-reduce:w-full"
            >
              <Names companies={companies} />
              {/* The second copy fills the space behind the first one, so the row has no end. */}
              <Names companies={companies} isCopy />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Names({ companies, isCopy = false }: { companies: MarqueeCompany[]; isCopy?: boolean }) {
  return (
    <ul
      aria-hidden={isCopy || undefined}
      // As wide as the row or wider, so a few names still fill it.
      className={cn(
        "flex min-w-[min(64rem,calc(100cqw-2rem))] shrink-0 items-center justify-around motion-reduce:min-w-0 motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-8",
        isCopy && "motion-reduce:hidden",
      )}
    >
      {companies.map((company) => (
        <li key={company.name} className="px-6 motion-reduce:px-3 @3xl:px-9">
          <Wordmark {...company} />
        </li>
      ))}
    </ul>
  );
}

function Wordmark({ name, look, mark, logo }: MarqueeCompany) {
  if (logo) return <span className="flex h-8 items-center">{logo}</span>;
  return (
    <span className={cn("flex h-8 items-center gap-2.5 text-xl whitespace-nowrap", look)}>
      {mark && (
        <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="currentColor" aria-hidden="true">
          <path d={mark} />
        </svg>
      )}
      {name}
    </span>
  );
}
