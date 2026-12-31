import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ApprovalQueue } from "@/components/presets/approval-queue";
import type { QueueItem } from "@/components/presets/approval-queue-item";

const item: QueueItem = { id: "a", title: "Send a reply", agent: "Support agent", effect: { kind: "message", to: "lena@example.com", text: "Hello Lena" } };
async function change(text: string) {
  await userEvent.click(screen.getByRole("button", { name: /^Change/ }));
  await userEvent.clear(screen.getByRole("textbox", { name: "Message" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Message" }), text);
  await userEvent.click(screen.getByRole("button", { name: "Approve" }));
}

test("sends the answer with what people changed, once the time for undo is over", async () => {
  const onDecide = vi.fn(async () => {});
  render(<ApprovalQueue items={[item]} onDecide={onDecide} undoTime={300} />);
  await change("Hi Lena");
  expect(onDecide).not.toHaveBeenCalled();
  await vi.waitFor(() => expect(onDecide).toHaveBeenCalledExactlyOnceWith({ id: "a", answer: "approved", effect: { ...item.effect, text: "Hi Lena" } }));
});

test("an answer that was not saved comes back with what people changed", async () => {
  const onDecide = vi.fn(() => Promise.reject(new Error("no")));
  render(<ApprovalQueue items={[item]} onDecide={onDecide} undoTime={50} />);
  await change("Hi Lena");
  expect(await screen.findByText("Your answer was not saved. Try again.")).toBeTruthy();
  expect(screen.getByRole("region", { name: "Message" }).textContent).toBe("Hi Lena");
  await new Promise((resolve) => setTimeout(resolve, 400));
  await userEvent.click(screen.getByRole("button", { name: /^Approve/ }));
  await vi.waitFor(() => expect(onDecide).toHaveBeenCalledTimes(2));
  expect(onDecide).toHaveBeenLastCalledWith({ id: "a", answer: "approved", effect: { ...item.effect, text: "Hi Lena" } });
});

test("undo keeps what people changed, and nothing is sent", async () => {
  const onDecide = vi.fn(async () => {});
  render(<ApprovalQueue items={[item]} onDecide={onDecide} />);
  await change("Hi Lena");
  await userEvent.click(screen.getByRole("button", { name: /^Undo/ }));
  expect(screen.getByRole("region", { name: "Message" }).textContent).toBe("Hi Lena");
  expect(onDecide).not.toHaveBeenCalled();
});

test("without items it shows gray shapes", () => {
  render(<ApprovalQueue onDecide={async () => {}} />);
  expect(screen.getByText("Loading")).toBeTruthy();
});

test("a rule for the next time goes with the answer, and shows how risky it is", async () => {
  const onDecide = vi.fn(async () => {});
  const risky: QueueItem = { ...item, risk: { level: "medium", reasons: ["38 people get it."] }, rules: [{ id: "small", label: "Send short replies" }] };
  render(<ApprovalQueue items={[risky]} onDecide={onDecide} undoTime={50} />);
  expect(screen.getByText("Medium risk")).toBeTruthy();
  expect(screen.getByText("38 people get it.")).toBeTruthy();
  await userEvent.click(screen.getByRole("combobox", { name: "Next time" }));
  await userEvent.click(await screen.findByRole("option", { name: "Send short replies" }));
  await userEvent.click(screen.getByRole("button", { name: /^Approve/ }));
  await vi.waitFor(() => expect(onDecide).toHaveBeenCalledExactlyOnceWith({ id: "a", answer: "approved", rule: "small" }));
});

test("says when a rule was not removed", async () => {
  const onRemoveRule = vi.fn(() => Promise.reject(new Error("no")));
  render(<ApprovalQueue items={[]} onDecide={async () => {}} rules={[{ id: "small", label: "Send short replies", agent: "Claude" }]} onRemoveRule={onRemoveRule} />);
  await userEvent.click(screen.getByRole("button", { name: "Remove the rule: Send short replies" }));
  expect(onRemoveRule).toHaveBeenCalledExactlyOnceWith("small");
  expect(await screen.findByText("The rule was not removed. Try again.")).toBeTruthy();
});
