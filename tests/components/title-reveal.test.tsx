import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { TitleReveal } from "@/components/presets/title-reveal";
import Basic from "@/registry/examples/title-reveal/basic";
import Blur from "@/registry/examples/title-reveal/blur";
import Letters from "@/registry/examples/title-reveal/letters";
import Story from "@/registry/examples/title-reveal/page";

const Observer = globalThis.IntersectionObserver;
afterEach(() => {
  vi.stubGlobal("IntersectionObserver", Observer);
  vi.restoreAllMocks();
});

let look: (entry: { isIntersecting: boolean; bottom: number }) => void;
function watch() {
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(call: (entries: unknown[]) => void) {
        look = ({ isIntersecting, bottom }) => act(() => call([{ isIntersecting, boundingClientRect: { bottom } }]));
      }
      observe() {}
      disconnect() {}
    },
  );
}
// jsdom has no animations, so React listens for the old name.
const endOf = (word: Element) => fireEvent(word, new Event("webkitAnimationEnd", { bubbles: true }));
const phase = () => screen.getByRole("heading", { hidden: true }).dataset.phase;

test("it waits below the screen, plays when reached, and becomes plain text", () => {
  watch();
  render(<TitleReveal as="h3" style={{ opacity: 0 }}>Two words</TitleReveal>);
  look({ isIntersecting: false, bottom: 2000 });
  expect(phase()).toBe("hold");
  look({ isIntersecting: true, bottom: 500 });
  expect(phase()).toBe("play");
  const words = screen.getByRole("heading", { level: 3, name: "Two words" }).querySelectorAll(".title-reveal-word > span");
  endOf(words[0]);
  expect(phase()).toBe("play");
  endOf(words[1]);
  expect(phase()).toBe("done");
  expect(document.querySelector(".title-reveal-word")).toBeNull();
});

test("letters are read as one title, and only the last one ends it", () => {
  watch();
  render(<TitleReveal by="letters" style={{ opacity: 0 }}>Two words</TitleReveal>);
  look({ isIntersecting: true, bottom: 500 });
  const letters = screen.getByRole("heading", { name: "Two words" }).querySelectorAll("i");
  expect([...letters].map((letter) => letter.textContent).join("")).toBe("Twowords");
  // The first letter of the last word is not the end.
  endOf(letters[3]);
  expect(phase()).toBe("play");
  endOf(letters[7]);
  expect(phase()).toBe("done");
  expect(screen.getByRole("heading").textContent).toBe("Two words");
});

test("a blurred title is plain text after its last word", () => {
  watch();
  render(<TitleReveal by="blur" style={{ opacity: 0 }}>Two words</TitleReveal>);
  look({ isIntersecting: true, bottom: 500 });
  const words = document.querySelectorAll(".title-reveal-soft");
  expect(words).toHaveLength(2);
  endOf(words[0]);
  expect(phase()).toBe("play");
  endOf(words[1]);
  expect(phase()).toBe("done");
});

test("a title that people already read, or scrolled past, stays as it is", () => {
  watch();
  const { unmount } = render(<TitleReveal>Seen</TitleReveal>);
  look({ isIntersecting: true, bottom: 500 });
  expect(phase()).toBe("done");
  unmount();
  render(<TitleReveal style={{ opacity: 0 }}>Past</TitleReveal>);
  look({ isIntersecting: false, bottom: -10 });
  expect(phase()).toBe("done");
});

test("the examples render", () => {
  render(<><Basic /><Letters /><Blur /><Story /></>);
  expect(screen.getAllByRole("heading").length).toBe(6);
});
