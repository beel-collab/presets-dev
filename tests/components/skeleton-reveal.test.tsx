import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { SkeletonPiece, SkeletonReveal } from "@/components/presets/skeleton-reveal";
import Basic from "@/registry/examples/skeleton-reveal/basic";
import Comments from "@/registry/examples/skeleton-reveal/comments";

const cancel = vi.fn();
beforeEach(() => {
  Element.prototype.animate = () => ({ finished: Promise.resolve(), cancel }) as unknown as Animation;
});
afterEach(() => vi.useRealTimers());

const shapes = () => document.querySelectorAll("[data-slot=skeleton]").length;
const card = (name?: string) => (
  <SkeletonReveal loading={!name} label="Loading the person">
    <SkeletonPiece lines={2}>{name}</SkeletonPiece>
  </SkeletonReveal>
);

test("the shapes make place for the content, and come back", async () => {
  const { rerender } = render(card());
  expect(screen.getByRole("status").textContent).toBe("Loading the person");
  expect(shapes()).toBe(2);
  await act(async () => rerender(card("Lena Hoff")));
  expect(screen.getByText("Lena Hoff")).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("");
  expect(shapes()).toBe(0);
  rerender(card());
  expect(screen.queryByText("Lena Hoff")).toBeNull();
  expect(shapes()).toBe(2);
});

test("content that is there from the start shows no shapes", () => {
  render(card("Owen Adams"));
  expect(shapes()).toBe(0);
});

test("the examples load", async () => {
  vi.useFakeTimers();
  render(<><Basic /><Comments /></>);
  await act(async () => vi.advanceTimersByTime(2000));
  expect(screen.getByText("Lake, for docs")).toBeTruthy();
  fireEvent.click(screen.getAllByRole("button", { name: "Load again" })[1]);
  expect(screen.queryByText("Owen Adams")).toBeNull();
});
