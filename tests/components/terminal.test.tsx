import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Terminal, TerminalLine } from "@/components/presets/terminal";
import Basic from "@/registry/examples/terminal/basic";
import Failed from "@/registry/examples/terminal/failed";
import Long from "@/registry/examples/terminal/long";

afterEach(() => void vi.useRealTimers());
const commands = [{ command: "ls", output: ["one", "two"] }, { command: "pwd", output: ["/home"] }];
const shown = (text: string) => screen.getByText(text).getAttribute("data-shown") === "true";

test("plays letter by letter, can be paused, skipped and played again", () => {
  vi.useFakeTimers();
  render(<Terminal commands={commands} autoPlay={false} />);
  expect(shown("/home")).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Play again" }));
  expect(shown("one")).toBe(false);
  for (let i = 0; i < 3; i++) act(() => void vi.advanceTimersByTime(800));
  expect(shown("one")).toBe(true);
  expect(shown("/home")).toBe(false);
  fireEvent.click(screen.getByRole("button", { name: "Pause" }));
  for (let i = 0; i < 20; i++) act(() => void vi.advanceTimersByTime(1000));
  expect(shown("/home")).toBe(false);
  fireEvent.click(screen.getByRole("button", { name: "Skip to the end" }));
  expect(shown("/home")).toBe(true);
});

test("all text is there for screen readers before it plays, and copy takes only the commands", async () => {
  const writeText = vi.fn(async () => {});
  Object.assign(navigator, { clipboard: { writeText } });
  const { container } = render(<Terminal commands={commands} />);
  expect(container.querySelector("pre")?.textContent).toBe("lsonetwopwd/home");
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Copy the commands" })));
  expect(writeText).toHaveBeenCalledWith("ls\npwd");
});

test("a tone has a word, and the examples render", () => {
  render(<><TerminalLine tone="error">No key</TerminalLine><Basic /><Failed /><Long /></>);
  expect(screen.getAllByText("Failed:").length).toBe(2);
});
