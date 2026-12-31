import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { TextReveal } from "@/components/presets/text-reveal";
import Wipe from "@/registry/examples/text-reveal/wipe";

/** The name React listens to where the browser has no AnimationEvent. */
const end = (word: Element) => fireEvent(word, new Event("webkitAnimationEnd", { bubbles: true }));

test("the words are on the page from the start, and are plain text after the last one", () => {
  const { container } = render(<TextReveal effect="blur">One two three</TextReveal>);
  const words = [...container.querySelectorAll<HTMLElement>("[data-effect=blur]")];
  expect(words.map((word) => word.textContent)).toEqual(["One", "two", "three"]);
  end(words[0]);
  expect(container.querySelector("[data-phase=play]")).toBeTruthy();
  end(words[2]);
  expect(container.querySelector("[data-phase=done]")!.textContent).toContain("One two three");
  expect(container.querySelector("[data-effect]")).toBeNull();
});

test("a wipe gives long words more time, and starts them one after the other", () => {
  const { container } = render(<TextReveal effect="wipe">A considerable step</TextReveal>);
  const read = (name: string) => [...container.querySelectorAll<HTMLElement>("[data-effect]")].map((word) => parseFloat(word.style.getPropertyValue(name)));
  const [a, long, step] = read("--long");
  expect(long).toBeGreaterThan(step);
  expect(step).toBeGreaterThan(a);
  expect(read("--wait")).toEqual(read("--wait").toSorted((one, two) => one - two));
});

test("Replay starts it again", () => {
  const { container } = render(<Wipe />);
  const last = [...container.querySelectorAll("[data-effect]")].at(-1)!;
  end(last);
  expect(container.querySelector("[data-effect]")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Replay" }));
  expect(container.querySelector("[data-effect]")).toBeTruthy();
});
