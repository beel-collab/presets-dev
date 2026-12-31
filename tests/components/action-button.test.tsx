import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { ActionButton } from "@/components/presets/action-button";
import Basic from "@/registry/examples/action-button/basic";
import Form from "@/registry/examples/action-button/form";
import States from "@/registry/examples/action-button/states";

afterEach(() => vi.useRealTimers());

test("the examples render", () => {
  for (const Example of [Basic, Form, States]) render(<Example />).unmount();
});

test("works once, says it is done, and goes back", async () => {
  vi.useFakeTimers();
  let finish = () => {};
  const onAction = vi.fn(() => new Promise<void>((done) => (finish = done)));
  render(<ActionButton onAction={onAction} words={{ working: "Saving", done: "Saved" }}>Save</ActionButton>);
  const button = screen.getByRole("button");
  fireEvent.click(button);
  fireEvent.click(button);
  expect(onAction).toHaveBeenCalledTimes(1);
  expect(button.getAttribute("aria-busy")).toBe("true");
  expect(screen.getByRole("status").textContent).toBe("Saving");
  await act(async () => finish());
  expect(button.dataset.state).toBe("done");
  expect(screen.getByRole("status").textContent).toBe("Saved");
  act(() => vi.advanceTimersByTime(2000));
  expect(button.dataset.state).toBe("idle");
});

test("a failure says why, and the same button tries again", async () => {
  const onAction = vi.fn().mockRejectedValueOnce(new Error("The disk is full.")).mockResolvedValue(undefined);
  render(<ActionButton onAction={onAction}>Save</ActionButton>);
  fireEvent.click(screen.getByRole("button"));
  expect((await screen.findByRole("alert")).textContent).toBe("The disk is full.");
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  await act(async () => {});
  expect(onAction).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("button").dataset.state).toBe("done");
});

test("errors that are not for people show a general sentence", async () => {
  render(<ActionButton onAction={() => Promise.reject(new TypeError("Failed to fetch"))}>Save</ActionButton>);
  fireEvent.click(screen.getByRole("button"));
  expect((await screen.findByRole("alert")).textContent).toBe("That did not work.");
});

test("follows the state of a form", () => {
  const onSubmit = vi.fn((event) => event.preventDefault());
  const { container } = render(<form onSubmit={onSubmit}><ActionButton type="submit" status="failed" problem="No connection.">Save</ActionButton></form>);
  expect(screen.getByRole("alert").textContent).toBe("No connection.");
  fireEvent.click(container.querySelector("button")!);
  expect(onSubmit).toHaveBeenCalledTimes(1);
});
