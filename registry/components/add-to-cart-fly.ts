export const flightEvent = "cart-flight"; // The cart listens to this on itself, so its number waits for the picture.

/** The closest cart button people can see. A page may have one for phones and one for large screens. */
export function findCart(from: Element) {
  for (let area: Element | null = from; area; area = area.parentElement) {
    const cart = [...area.querySelectorAll("[data-slot=cart-button]")].find((one) => one.getClientRects().length > 0);
    if (cart) return cart;
  }
}

/** Sends a small copy of the picture along a curve, from one place to the other. Nothing on the page has to wait for it. */
export function fly(picture: Element, from: Element, to: Element, back = false) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const [start, end] = [from.getBoundingClientRect(), to.getBoundingClientRect()];
  if (!start.width || !end.width) return Promise.resolve();
  // A cart far above the screen is still the direction, but the picture does not have to go all the way.
  const targetY = Math.min(Math.max(end.top + end.height / 2, -40), innerHeight + 40);
  const targetX = Math.min(Math.max(end.left + end.width / 2, -40), innerWidth + 40);

  const isPicture = picture instanceof HTMLImageElement;
  const copy = document.createElement(isPicture ? "img" : "span");
  if (isPicture) Object.assign(copy, { src: picture.currentSrc || picture.src, alt: "" });
  copy.setAttribute("aria-hidden", "true");
  copy.dataset.slot = "cart-flight";
  copy.className = "pointer-events-none fixed z-100 bg-primary object-cover shadow-lg";
  // It starts small enough to look like a copy that is taken away, not like the photo leaving its card.
  const size = isPicture ? Math.min(start.width, start.height, 160) : 24;
  copy.style.cssText = `left:0;top:0;width:${size}px;height:${size}px;border-radius:${size / 5}px`;
  document.body.append(copy);

  const x = targetX - (start.left + start.width / 2);
  const y = targetY - (start.top + start.height / 2);
  // The curve goes over the straight line, higher when the way is longer.
  const lift = Math.min(120, 30 + Math.hypot(x, y) * 0.18);
  const frames = Array.from({ length: 17 }, (_, step): Keyframe => {
    const at = step / 16;
    const way = at * at * (3 - 2 * at);
    const small = 1 - way * (1 - 20 / size);
    return {
      transform: `translate(${start.left + (start.width - size) / 2 + x * way}px, ${start.top + (start.height - size) / 2 + y * way - Math.sin(Math.PI * way) * lift}px) scale(${small.toFixed(3)})`,
      opacity: Math.min(1, at * 8, (1 - at) * 8 + 0.2),
    };
  });
  const flight = copy.animate(frames, { duration: back ? 380 : 520, direction: back ? "reverse" : "normal", fill: "both" });
  return flight.finished.then(
    () => copy.remove(),
    () => copy.remove(),
  );
}
