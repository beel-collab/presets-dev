import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { InlineConfirm } from "@/components/presets/inline-confirm";
import Basic from "@/registry/examples/inline-confirm/basic";
import List from "@/registry/examples/inline-confirm/list";

const button = (name: string) => screen.getByRole("button", { name });
const later = () => vi.spyOn(performance, "now").mockReturnValue(performance.now() + 1000);

test("the examples render", () => {
  for (const Example of [Basic, List]) render(<Example />).unmount();
});

test("it asks first, starts on the no button, and Esc goes back", () => {
  const onConfirm = vi.fn();
  render(<InlineConfirm question="Delete the shop?" confirm="Delete" onConfirm={onConfirm}>Delete shop</InlineConfirm>);
  fireEvent.click(button("Delete shop"));
  expect(screen.getByRole("group", { name: "Delete the shop?" })).toBeTruthy();
  expect(document.activeElement).toBe(button("Cancel"));
  // The second half of a double click.
  fireEvent.click(button("Delete"));
  expect(onConfirm).not.toHaveBeenCalled();
  fireEvent.keyDown(button("Cancel"), { key: "Escape" });
  expect(document.activeElement).toBe(button("Delete shop"));
});

test("a failure can be tried again, and then it says that it is done", async () => {
  const onConfirm = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue(undefined);
  render(<InlineConfirm question="Stop now?" confirm="Stop" done="Stopped" problem="Not stopped." onConfirm={onConfirm}>Stop orders</InlineConfirm>);
  fireEvent.click(button("Stop orders"));
  const time = later();
  await act(async () => fireEvent.click(button("Stop")));
  expect(screen.getByRole("alert").textContent).toBe("Not stopped.");
  await act(async () => fireEvent.click(button("Try again")));
  time.mockRestore();
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Stopped"));
  expect(onConfirm).toHaveBeenCalledTimes(2);
});

test("a press outside closes the question", () => {
  render(<InlineConfirm question="Stop now?" confirm="Stop" onConfirm={() => {}}>Stop orders</InlineConfirm>);
  fireEvent.click(button("Stop orders"));
  fireEvent.pointerDown(document.body);
  expect(screen.queryByRole("group")).toBeNull();
});
