import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const gentle = "cubic-bezier(0.16, 1, 0.3, 1)";
const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The area the widget may use: the window, or the box of a sample. Too small for a panel, it becomes a sheet. */
export function useLayer() {
  const [layer, setLayer] = useState<HTMLElement | null>(null);
  const [isSheet, setIsSheet] = useState(false);
  const measure = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    const read = () => setIsSheet(element.offsetWidth < 512 || element.offsetHeight < 480);
    read();
    setLayer(element);
    const observer = new ResizeObserver(read);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { layer, isSheet, measure };
}

/** The pages of the panel. Each stays as people left it, and going back puts the focus where it was. */
export function usePages(popup: RefObject<HTMLElement | null>) {
  const [stack, setStack] = useState(["home"]);
  const [opened, setOpened] = useState(stack);
  const places = useRef<Record<string, Element | null>>({});
  const next = useRef<{ view: string; isBack: boolean; at?: string }>(null);
  const viewOf = (view: string) => popup.current?.querySelector(`[data-view="${CSS.escape(view)}"]`);

  function startOf(view: string) {
    // On a phone the keyboard must not cover a conversation that people want to read.
    const wantsText = view.startsWith("talk:") && !(matchMedia("(pointer: coarse)").matches && viewOf(view)?.querySelector("[data-message]"));
    return viewOf(view)?.querySelector<HTMLElement>(wantsText ? "textarea" : "[data-start], [role=region]");
  }

  /** Goes to the last page of this list. "at" is a part of that page. */
  function show(wanted: string[], at?: string) {
    const now = stack[stack.length - 1];
    const view = wanted[wanted.length - 1];
    const before = stack.indexOf(view);
    const isBack = before >= 0;
    if (popup.current?.contains(document.activeElement)) places.current[now] = document.activeElement?.closest("[data-view]") ? document.activeElement : null;
    next.current = { view, isBack, at };
    setStack(isBack ? stack.slice(0, before + 1) : wanted);
    setOpened((old) => [...new Set([...old, ...wanted])]);
  }

  useLayoutEffect(() => {
    const go = next.current;
    next.current = null;
    if (!go) return;
    const before = places.current[go.view];
    const target = go.at ? viewOf(go.view)?.querySelector<HTMLElement>(go.at) : go.isBack && before?.isConnected ? (before as HTMLElement) : startOf(go.view);
    target?.focus({ preventScroll: true });
    const scroller = target?.closest("[data-scroller]");
    // Not scrollIntoView, which would move the page behind as well.
    if (scroller && !go.isBack) scroller.scrollTop = go.at && target ? target.offsetTop - 12 : 0;
  });

  return { stack, opened, show, startOf };
}

/** The button moves out of the way when the keyboard reaches something that it covers. */
export function useStepAside(button: RefObject<HTMLElement | null>, layer: HTMLElement | null) {
  useEffect(() => {
    if (!layer) return;
    function look({ target }: FocusEvent) {
      const element = button.current;
      if (!element || !(target instanceof Element)) return;
      element.removeAttribute("data-aside");
      if (layer!.contains(target)) return;
      const [mine, theirs] = [element.getBoundingClientRect(), target.getBoundingClientRect()];
      // Something large, such as the whole page, is never covered by it.
      const isSmall = theirs.height < 200;
      element.toggleAttribute("data-aside", isSmall && mine.left < theirs.right && mine.right > theirs.left && mine.top < theirs.bottom && mine.bottom > theirs.top);
    }
    document.addEventListener("focusin", look);
    return () => document.removeEventListener("focusin", look);
  }, [button, layer]);
}

/** Keeps the sheet above the keyboard of a phone, which covers the page without making it smaller. */
export function useKeyboardRoom(element: HTMLElement | null) {
  useEffect(() => {
    const view = window.visualViewport;
    if (!view || !element) return;
    function fit() {
      // While people zoom in, the size of the sheet stays.
      if (view!.scale > 1.01) return;
      element!.style.setProperty("--sheet-top", `${view!.offsetTop}px`);
      element!.style.setProperty("--sheet-height", `${view!.height}px`);
    }
    fit();
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
      element.style.removeProperty("--sheet-top");
      element.style.removeProperty("--sheet-height");
    };
  }, [element]);
}

/** Moves an element to its place from where its words were before. */
export function flyFrom(from: DOMRect, element?: Element | null) {
  if (!element || isStill()) return;
  const to = element.getBoundingClientRect();
  element.animate([{ translate: `${from.left - to.left}px ${from.top - to.top}px` }, { translate: "0 0" }], { duration: 480, easing: gentle });
}
