const isQuick = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Unlayered, so the ring also shows on a control that has its own focus outline. */
export const pointStyles = `[data-guide-target] { outline: 2px solid var(--foreground) !important; outline-offset: 4px !important; }`;

const middle = ({ left, top, width, height }: DOMRect) => ({ x: left + width / 2, y: top + height / 2 });

let stopPointing = () => {};

/** Sends a ring from the pressed button to a place in your product, and puts the keyboard focus there. */
export function pointAt(from: Element, target: HTMLElement) {
  stopPointing();
  target.scrollIntoView({ block: "center", behavior: "instant" });
  target.focus({ preventScroll: true });

  const [start, end] = [from.getBoundingClientRect(), target.getBoundingClientRect()];
  const ring = document.createElement("div");
  ring.ariaHidden = "true";
  ring.style.cssText = "position:fixed;z-index:60;pointer-events:none;border:2px solid";
  // The end of the page can have other colors than the place people are in.
  ring.style.color = getComputedStyle(target).getPropertyValue("--foreground");
  const place = (box: DOMRect, gap: number) => ({ left: `${box.left - gap}px`, top: `${box.top - gap}px`, width: `${box.width + gap * 2}px`, height: `${box.height + gap * 2}px` });
  document.body.append(ring);
  const radius = getComputedStyle(target).borderRadius;
  const flight = ring.animate(
    [
      { ...place(start, 0), borderRadius: getComputedStyle(from).borderRadius, opacity: 0.3 },
      { ...place(end, 6), borderRadius: radius, opacity: 1 },
    ],
    { duration: isQuick() ? 0 : 520, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" },
  );

  function land() {
    ring.remove();
    target.dataset.guideTarget = "";
  }
  flight.onfinish = land;
  const controller = new AbortController();
  stopPointing = () => {
    flight.cancel();
    ring.remove();
    delete target.dataset.guideTarget;
    controller.abort();
    stopPointing = () => {};
  };
  // The ring stays until people go on to something else.
  target.addEventListener("blur", () => stopPointing(), { signal: controller.signal });
  document.addEventListener("keydown", ({ key }) => key === "Escape" && stopPointing(), { signal: controller.signal });
}

/** Lets the box fly into the button that brings it back, or out of it. */
export function flyHome(box: HTMLElement, home: HTMLElement | null, isLeaving: boolean) {
  const [from, to] = [middle(box.getBoundingClientRect()), home ? middle(home.getBoundingClientRect()) : undefined];
  const away = { transform: to ? `translate(${to.x - from.x}px, ${to.y - from.y}px) scale(0.08)` : "translateY(1rem)", opacity: 0 };
  const here = { transform: "none", opacity: 1 };
  const duration = isQuick() ? 0 : 420;
  const flight = box.animate(isLeaving ? [here, { opacity: 0.9, offset: 0.6 }, away] : [away, { opacity: 0.9, offset: 0.4 }, here], {
    duration,
    easing: isLeaving ? "cubic-bezier(0.5, 0, 0.6, 1)" : "cubic-bezier(0.16, 1, 0.3, 1)",
    fill: isLeaving ? "forwards" : "none",
  });
  // The button takes it in with one small nod.
  if (isLeaving && duration) home?.animate({ scale: ["1", "1.12", "1"] }, { duration: 260, delay: duration - 90, easing: "ease-out" });
  return flight;
}
