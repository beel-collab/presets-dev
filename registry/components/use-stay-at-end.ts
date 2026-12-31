import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Keeps a scrolling box at its end while its content grows, but only when the person is already there.
 * The first scroll up ends it. Coming back to the end starts it again.
 */
export function useStayAtEnd() {
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  const following = useRef(true);
  const frame = useRef(0);
  const before = useRef({ top: 0, height: 0 });
  const first = useRef<{ id: string; top: number }>(null);

  /** Glides to the end, also while the end moves further down. */
  const toEnd = useCallback((smooth = true) => {
    const box = scroller.current;
    if (!box) return;
    following.current = true;
    setAway(false);
    cancelAnimationFrame(frame.current);
    const end = () => box.scrollHeight - box.clientHeight;
    if (!smooth || reducedMotion()) {
      box.scrollTop = end();
      return;
    }
    // From far away only the last stretch is animated.
    let at = Math.max(box.scrollTop, end() - box.clientHeight * 1.5);
    let time = performance.now();
    box.scrollTop = at;
    function step(now: number) {
      if (!box || !following.current) return;
      at += (end() - at) * (1 - Math.exp(-Math.max(now - time, 0) / 90));
      time = now;
      const done = end() - at < 0.5;
      box.scrollTop = done ? end() : at;
      if (!done) frame.current = requestAnimationFrame(step);
    }
    frame.current = requestAnimationFrame(step);
  }, []);

  /** Call it when messages were added in front. The ones in view stay where they are. */
  const keepPlace = useCallback((id: string | undefined) => {
    const box = scroller.current;
    const find = (key: string) => box?.querySelector(`[data-message="${CSS.escape(key)}"]`);
    const topOf = (element: Element) => element.getBoundingClientRect().top - content.current!.getBoundingClientRect().top;
    if (!box) return;
    const old = first.current && find(first.current.id);
    if (following.current) toEnd(false);
    else if (old) box.scrollTop += topOf(old) - first.current!.top;
    const now = id === undefined ? undefined : find(id);
    first.current = now ? { id: id!, top: topOf(now) } : null;
  }, [toEnd]);

  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const distance = () => box.scrollHeight - box.clientHeight - box.scrollTop;
    function stop() {
      following.current = false;
    }
    let up = -Infinity;
    function handleScroll(event: Event) {
      const { top, height } = before.current;
      before.current = { top: box!.scrollTop, height: box!.scrollHeight };
      // When content folds away the browser moves the scroll up. That was not the person.
      if (box!.scrollTop < top - 1 && box!.scrollHeight >= height) stop();
      // A last bit of the glide can arrive after the person scrolled up. It does not start the following again.
      else if (box!.scrollTop > top && distance() < 24 && event.timeStamp - up > 200) following.current = true;
      setAway(!following.current && distance() > 120);
    }
    // Quicker than the scroll event, so the glide never pulls against the person.
    function handleWheel(event: WheelEvent) {
      if (event.deltaY >= 0 || box!.scrollTop <= 0) return;
      up = event.timeStamp;
      stop();
    }
    let finger = 0;
    function handleTouchStart(event: TouchEvent) {
      finger = event.touches[0].clientY;
    }
    function handleTouchMove(event: TouchEvent) {
      if (event.touches[0].clientY <= finger + 2) return;
      up = event.timeStamp;
      stop();
    }
    box.addEventListener("scroll", handleScroll, { passive: true });
    box.addEventListener("wheel", handleWheel, { passive: true });
    box.addEventListener("touchstart", handleTouchStart, { passive: true });
    box.addEventListener("touchmove", handleTouchMove, { passive: true });
    return () => {
      box.removeEventListener("scroll", handleScroll);
      box.removeEventListener("wheel", handleWheel);
      box.removeEventListener("touchstart", handleTouchStart);
      box.removeEventListener("touchmove", handleTouchMove);
      cancelAnimationFrame(frame.current);
    };
  }, []);

  // The content box comes and goes with the empty state, so this looks at it after each render.
  const observer = useRef<ResizeObserver>(null);
  const observed = useRef<Element>(null);
  useLayoutEffect(() => {
    const box = scroller.current;
    if (!box || observed.current === content.current) return;
    observer.current ??= new ResizeObserver((entries) => {
      // The box itself changes when a keyboard opens or the prompt grows. That needs no glide.
      if (following.current) toEnd(!entries.some(({ target }) => target === scroller.current));
      else setAway(box.scrollHeight - box.clientHeight - box.scrollTop > 120);
    });
    if (observed.current) observer.current.unobserve(observed.current);
    observed.current = content.current;
    observer.current.observe(box);
    if (content.current) observer.current.observe(content.current);
  });
  useEffect(
    () => () => {
      observer.current?.disconnect();
      observer.current = null;
      observed.current = null;
    },
    [],
  );

  return { scroller, content, away, toEnd, keepPlace };
}
