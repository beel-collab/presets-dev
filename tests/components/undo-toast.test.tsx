import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { UndoToast, type UndoToastProps, type UndoItem } from "@/components/presets/undo-toast";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const lamp = { id: "lamp", message: "Lamp removed" };
const wait = (time: number) => act(() => vi.advanceTimersByTime(time));

function setup(props: Partial<UndoToastProps<UndoItem>> = {}) {
  const calls = { onUndo: vi.fn(), onClose: vi.fn() };
  const view = render(<UndoToast item={lamp} duration={5000} {...calls} {...props} />);
  return { ...calls, show: (item: UndoItem | null) => view.rerender(<UndoToast item={item} duration={5000} {...calls} {...props} />) };
}

test("closes once when the time is over", () => {
  const { onClose, show } = setup();
  wait(4500);
  expect(onClose).not.toHaveBeenCalled();
  wait(700);
  expect(onClose).toHaveBeenCalledExactlyOnceWith(lamp);
  show(null);
  expect(screen.getByRole("status").textContent).toBe("");
});

test("the time waits while people are on the button, and goes on from there", () => {
  const { onClose } = setup();
  wait(4000);
  const undo = screen.getByRole("button", { name: "Undo" });
  act(() => undo.focus());
  wait(60_000);
  expect(onClose).not.toHaveBeenCalled();
  act(() => undo.blur());
  wait(800);
  expect(onClose).not.toHaveBeenCalled();
  wait(600);
  expect(onClose).toHaveBeenCalledOnce();
});

test("another item starts the time again", () => {
  const { onClose, show } = setup();
  wait(4000);
  const paper = { id: "paper", message: "Paper removed" };
  show(paper);
  wait(4500);
  expect(onClose).not.toHaveBeenCalled();
  wait(700);
  expect(onClose).toHaveBeenCalledExactlyOnceWith(paper);
});

test("undoes with the button and with the keyboard, but not while typing", () => {
  const { onUndo, show } = setup();
  render(<input aria-label="Name" />);
  fireEvent.click(screen.getByRole("button", { name: "Undo" }));
  fireEvent.keyDown(document.body, { key: "z", metaKey: true });
  expect(onUndo.mock.calls).toEqual([[lamp], [lamp]]);
  fireEvent.keyDown(screen.getByRole("textbox"), { key: "z", metaKey: true });
  show(null);
  fireEvent.keyDown(document.body, { key: "z", metaKey: true });
  expect(onUndo).toHaveBeenCalledTimes(2);
});
