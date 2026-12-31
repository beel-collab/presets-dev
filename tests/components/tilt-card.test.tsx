import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { TiltCard } from "@/components/presets/tilt-card";
import Basic from "@/registry/examples/tilt-card/basic";
import Member from "@/registry/examples/tilt-card/member";
import Photo from "@/registry/examples/tilt-card/photo";
import Products from "@/registry/examples/tilt-card/products";

afterEach(() => void vi.restoreAllMocks());

function setup() {
  render(<TiltCard data-testid="card">Prize</TiltCard>);
  const card = screen.getByTestId("card");
  card.getBoundingClientRect = () => ({ left: 100, top: 0, width: 200, height: 100 }) as DOMRect;
  return card;
}
const place = (card: HTMLElement) => ["--tilt-x", "--tilt-y"].map((name) => Number(card.style.getPropertyValue(name)));

test("it follows the pointer and comes back", () => {
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);
  const card = setup();
  fireEvent(card, new MouseEvent("pointermove", { bubbles: true, clientX: 250, clientY: 25 }));
  expect(place(card)).toEqual([0.5, -0.5]);
  fireEvent.pointerLeave(card);
  expect(place(card)).toEqual([0, 0]);
});

test("it stands still for people who want less motion", () => {
  const card = setup();
  fireEvent(card, new MouseEvent("pointermove", { bubbles: true, clientX: 250, clientY: 25 }));
  expect(card.style.getPropertyValue("--tilt-x")).toBe("");
});

test("the examples render", () => {
  render(<><Basic /><Member /><Photo /><Products /></>);
  expect(screen.getAllByRole("link")).toHaveLength(3);
});
