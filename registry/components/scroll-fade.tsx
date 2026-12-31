/** Put it inside a box that scrolls sideways and has `data-scroll-fade`. The sides fade where there is more to see. */
export function ScrollFade() {
  return (
    <style href="presets-scroll-fade" precedence="default">
      {css}
    </style>
  );
}

// Browsers without scroll-driven animations show no fade. The box still scrolls there.
const css = `
@property --side-start { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --side-end { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes side-start { to { --side-start: 2rem; } }
@keyframes side-end { from { --side-end: 2rem; } to { --side-end: 0px; } }
@supports (animation-timeline: scroll()) {
  [data-scroll-fade] {
    mask-image: linear-gradient(to right, transparent, #000 var(--side-start), #000 calc(100% - var(--side-end)), transparent);
    animation: side-start linear both, side-end linear both;
    animation-timeline: scroll(self x), scroll(self x);
    animation-range: 0 2rem, calc(100% - 2rem) 100%;
  }
  [data-scroll-fade]:focus-visible { mask-image: none; }
}`;
