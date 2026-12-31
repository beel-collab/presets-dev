import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { FeedbackButton } from "@/components/presets/feedback-button";
import Basic from "@/registry/examples/feedback-button/basic";
import Header from "@/registry/examples/feedback-button/header";

const open = async () => {
  fireEvent.click(screen.getByRole("button", { name: /Send feedback|Thank you/ }));
  return screen.findByRole<HTMLTextAreaElement>("textbox", { name: "What could be better?" });
};
const write = (box: HTMLElement, value: string) => fireEvent.change(box, { target: { value } });

test("the examples render", () => {
  for (const Example of [Basic, Header]) render(<Example />).unmount();
});

test("it sends the text, closes and says thank you", async () => {
  const onSend = vi.fn(async () => {});
  render(<FeedbackButton onSend={onSend} />);
  const box = await open();
  expect((screen.getByRole("button", { name: "Send" }) as HTMLButtonElement).disabled).toBe(true);
  write(box, " Larger photos ");
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Thank you"));
  expect(onSend.mock.calls).toEqual([["Larger photos"]]);
  await waitFor(() => expect(screen.queryByRole("textbox")).toBeNull());
  expect((await open()).value).toBe("");
});

test("when sending fails, the text stays", async () => {
  render(<FeedbackButton onSend={() => Promise.reject(new Error())} />);
  const box = await open();
  write(box, "Larger photos");
  fireEvent.keyDown(box, { key: "Enter", metaKey: true });
  await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("Not sent. Try again."));
  expect(box.value).toBe("Larger photos");
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  await waitFor(() => expect(screen.queryByRole("textbox")).toBeNull());
  expect((await open()).value).toBe("Larger photos");
});
