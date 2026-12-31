import { type CSSProperties, type ReactNode, useId } from "react";

export interface ManifestoProps {
  /** One short line above it. */
  title: string;
  /** What your company believes, in your own words. 40 to 90 words work best. */
  text: string;
  /** An img above the title. It is cut to a square. */
  picture?: ReactNode;
  /** Who says it, such as the names of the founders. */
  signature?: string;
}

// Each word turns from gray to full color while the text moves up the screen. Scrolling drives it, so there is no script.
// Browsers that cannot do this, and people who asked for less motion, get the finished text.
// The gray keeps a contrast of at least 3 to 1, which is enough for text this large.
const styles = `
@keyframes manifesto-light { from { color: color-mix(in oklab, var(--foreground) 46%, var(--background)) } }
@media screen and (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    [data-slot=manifesto-text] { view-timeline: --manifesto block; }
    [data-slot=manifesto-text] span {
      animation: manifesto-light linear both;
      animation-timeline: --manifesto;
      animation-range: cover calc(24% + var(--word) * 40%) cover calc(28% + var(--word) * 40%);
    }
  }
}
`;

export function Manifesto({ title, text, picture, signature }: ManifestoProps) {
  const titleId = useId();
  const words = text.split(/\s+/);
  return (
    <section aria-labelledby={titleId} className="@container w-full px-4 py-24">
      <style href="presets-manifesto" precedence="default">
        {styles}
      </style>
      <div className="mx-auto max-w-6xl">
        {picture && <div className="mb-8 size-32 overflow-hidden rounded-3xl bg-muted @3xl:size-40 [&>img]:size-full [&>img]:object-cover">{picture}</div>}
        <h2 id={titleId} className="text-xl font-semibold">
          {title}
        </h2>
        {/* Some screen readers would stop at every word, so they get the text in one piece. */}
        <p className="sr-only select-none">{text}</p>
        <p
          data-slot="manifesto-text"
          aria-hidden="true"
          className="mt-5 text-3xl leading-[1.22] font-medium tracking-tight text-pretty @lg:text-4xl @lg:leading-[1.2] @3xl:text-5xl @3xl:leading-[1.16]"
        >
          {words.map((word, index) => (
            <span key={index} style={{ "--word": index / words.length } as CSSProperties}>
              {word}{" "}
            </span>
          ))}
        </p>
        {signature && <p className="mt-10 text-base text-muted-foreground">{signature}</p>}
      </div>
    </section>
  );
}
