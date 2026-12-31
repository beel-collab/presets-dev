import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(cleanup);

// What jsdom does not have, and browsers do.
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
vi.stubGlobal("ResizeObserver", Observer);
vi.stubGlobal("IntersectionObserver", Observer);
window.matchMedia = (query) => ({
  // Tests do not wait for movement.
  matches: query.includes("prefers-reduced-motion: reduce"),
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
});
Element.prototype.scrollTo = () => {};
Element.prototype.scrollBy = () => {};
Element.prototype.scrollIntoView = () => {};
Element.prototype.getAnimations = () => [];
// Movement is over at once.
Element.prototype.animate = () => {
  const finished = Promise.resolve();
  const animation = {
    finished,
    playState: "finished",
    playbackRate: 1,
    cancel: () => {},
    finish: () => {},
    play: () => {},
    pause: () => {},
    addEventListener: (name: string, listener: () => void) => void (name === "finish" && finished.then(listener)),
    removeEventListener: () => {},
    set onfinish(listener: ((event: unknown) => void) | null) {
      if (listener) finished.then(() => listener({ currentTarget: animation }));
    },
  };
  return animation as unknown as Animation;
};
Element.prototype.setPointerCapture = () => {};
Element.prototype.releasePointerCapture = () => {};
Element.prototype.hasPointerCapture = () => false;
document.execCommand = () => false;
Object.defineProperty(document, "fonts", { value: { ready: Promise.resolve() } });
URL.createObjectURL = () => "blob:test";
URL.revokeObjectURL = () => {};
Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
Range.prototype.getBoundingClientRect = () => new DOMRect();
