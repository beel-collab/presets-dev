import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Carousel } from "@/components/presets/carousel";

test("only the slide at the start is the current one", () => {
  // Nothing has a size in this test, so give every slide its own place.
  Object.defineProperties(HTMLElement.prototype, {
    offsetLeft: { configurable: true, get() { return this.dataset.slot ? 0 : [...(this.parentElement?.children ?? [])].indexOf(this) * 300; } },
    scrollWidth: { configurable: true, get: () => 1200 },
    clientWidth: { configurable: true, get: () => 300 },
  });
  render(
    <Carousel label="Homes">
      <p>One</p>
      <p>Two</p>
      <p>Three</p>
    </Carousel>,
  );
  const current = () => ["One", "Two", "Three"].filter((text) => screen.getByText(text).closest("[data-current]"));
  expect(current()).toEqual(["One"]);
});
