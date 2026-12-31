import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CelebrateButton } from "@/components/presets/celebrate-button";
import Basic from "@/registry/examples/celebrate-button/basic";
import LastTask from "@/registry/examples/celebrate-button/last-task";

const papers = () => document.querySelectorAll("[data-slot=celebration]").length;
let finish: () => void;
beforeEach(() => {
  const finished = new Promise<void>((done) => (finish = done));
  Element.prototype.animate = () => ({ finished }) as unknown as Animation;
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);
});
afterEach(async () => {
  await act(async () => finish());
  vi.restoreAllMocks();
});

test("it celebrates when the work is done, not when it is pressed, and cleans up", async () => {
  let done = () => {};
  render(<CelebrateButton onAction={() => new Promise<void>((resolve) => (done = resolve))}>Open</CelebrateButton>);
  fireEvent.click(screen.getByRole("button"));
  expect(papers()).toBe(0);
  await act(async () => done());
  expect(papers()).toBe(1);
  await act(async () => finish());
  expect(papers()).toBe(0);
});

test("nothing flies after a failure", async () => {
  render(<CelebrateButton onAction={() => Promise.reject(new Error("The card was refused."))}>Open</CelebrateButton>);
  await act(async () => void fireEvent.click(screen.getByRole("button")));
  expect(screen.getByText("The card was refused.")).toBeTruthy();
  expect(papers()).toBe(0);
});

test("with a status of your own, only a change to done counts", () => {
  const { rerender } = render(<CelebrateButton status="done">Open</CelebrateButton>);
  expect(papers()).toBe(0);
  rerender(<CelebrateButton status="working">Open</CelebrateButton>);
  rerender(<CelebrateButton status="done">Open</CelebrateButton>);
  expect(papers()).toBe(1);
});

test("the last task celebrates", () => {
  render(<><Basic /><LastTask /></>);
  fireEvent.click(screen.getByRole("checkbox", { name: "Pass the last test" }));
  expect(screen.getByText("You finished the course.")).toBeTruthy();
  expect(papers()).toBe(1);
});
