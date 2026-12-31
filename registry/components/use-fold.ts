import { useLayoutEffect, useRef, useState } from "react";

/** Focus would be lost with the box, so it goes to the next control on the page. */
function moveFocusOut(box: HTMLElement) {
  if (!box.contains(document.activeElement)) return;
  const others = [...document.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, [tabindex]")].filter(
    (item) => item.tabIndex >= 0 && !item.matches(":disabled") && !box.contains(item) && !item.closest("[inert], [aria-hidden=true]") && item.getClientRects().length,
  );
  const next = others.find((item) => box.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING);
  (next ?? others.at(-1))?.focus({ preventScroll: true });
}

/** Folds a box away when open turns false, together with the space around it, and keeps it on the page until then. */
export function useFold<Box extends HTMLElement = HTMLDivElement>(open: boolean) {
  const ref = useRef<Box>(null);
  const was = useRef(open);
  const fold = useRef<Animation>(null);
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box || was.current === open) return;
    was.current = open;
    if (!open) moveFocusOut(box);
    if (fold.current) return fold.current.reverse();

    const parent = getComputedStyle(box.parentElement ?? box);
    const gap = parent.display.endsWith("flex") && parent.flexDirection.startsWith("column") ? parseFloat(parent.rowGap) || 0 : 0;
    const full = { height: `${box.offsetHeight}px`, overflow: "hidden" };
    const none = { height: "0px", paddingBlock: "0px", borderBlockWidth: "0px", marginTop: "0px", marginBottom: `${-gap}px`, opacity: 0, overflow: "hidden" };
    const animation = box.animate(open ? [none, full] : [full, none], {
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 240,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
      fill: "both",
    });
    fold.current = animation;
    animation.onfinish = () => {
      fold.current = null;
      if (was.current) animation.cancel();
      else setPresent(false);
    };
  }, [open]);

  return { ref, present };
}
