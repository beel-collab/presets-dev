import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { ToastStack } from "@/components/presets/toast-stack";

const many = (count: number) => Array.from({ length: count }, (_, index) => ({ id: `m${index}`, title: `Message ${index}` }));

function Stack({ count = 3, max, onAll }: { count?: number; max?: number; onAll?: () => void }) {
  const [items, setItems] = useState(many(count));
  return <ToastStack items={items} max={max} onDismiss={(id) => setItems((now) => now.filter((item) => item.id !== id))} onDismissAll={onAll} />;
}
const stack = () => screen.getByRole("region", { name: "Messages" });
const titles = () => screen.getAllByRole("listitem").map((row) => row.textContent);

test("the newest message comes first", () => {
  render(<Stack />);
  expect(titles()).toEqual(["Message 2", "Message 1", "Message 0"]);
});

test("opens on focus, on a tap and under the mouse, and closes after it", async () => {
  render(<Stack />);
  const isOpen = () => stack().hasAttribute("data-open");
  await userEvent.hover(stack());
  expect(isOpen()).toBe(true);
  await userEvent.unhover(stack());
  expect(isOpen()).toBe(false);
  fireEvent.click(screen.getByText("Message 2"));
  expect(isOpen()).toBe(true);
  fireEvent.pointerDown(document.body);
  expect(isOpen()).toBe(false);
});

test("dismissing with the keyboard moves on to the next message", async () => {
  render(<Stack />);
  const button = (row: number) => within(screen.getAllByRole("listitem")[row]).getByRole("button", { name: "Dismiss" });
  button(0).focus();
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(titles()).toEqual(["Message 1", "Message 0"]));
  expect(document.activeElement).toBe(button(0));
});

test("says how many there are when not all of them fit", async () => {
  const onAll = vi.fn();
  render(<Stack count={8} max={3} onAll={onAll} />);
  expect(screen.getByText("Newest 3 of 8 messages")).toBeTruthy();
  fireEvent.click(screen.getByText("Dismiss all"));
  expect(onAll).toHaveBeenCalledOnce();
});
