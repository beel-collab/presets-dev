import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { CodeReview, type CodeReviewProps } from "@/components/presets/code-review";

const viewer = { id: "lena", name: "Lena Hoff" };
const usual: CodeReviewProps = {
  viewer,
  change: { id: "7", title: "Say hello", author: { id: "paige", name: "Paige Nash" }, branch: "hello", into: "main" },
  files: [{ path: "a.txt", before: "Hi\n", after: "Hello\n" }],
  threads: [{ id: "t1", path: "a.txt", side: "after", from: 1, to: 1, comments: [{ id: "c1", author: viewer, at: "2026-03-10", text: "Is this right?" }] }],
  onSend: async () => {},
  onUpdate: async () => {},
};

test("resolving goes to the server, and comes back when it failed", async () => {
  const onUpdate = vi.fn().mockRejectedValue(new Error("no"));
  render(<CodeReview {...usual} onUpdate={onUpdate} />);
  await userEvent.click(screen.getByRole("button", { name: /^Resolve/ }));
  expect(onUpdate).toHaveBeenCalledExactlyOnceWith({ type: "resolve", threadId: "t1", resolved: true });
  expect((await screen.findAllByText(/could not be saved, so it is back/)).length).toBeGreaterThan(0);
  expect(screen.getByRole("button", { name: /^Resolve/ })).toBeTruthy();
});

test("without the change it is loading, and it can come later", () => {
  const { rerender } = render(<CodeReview {...usual} change={undefined} files={undefined} threads={undefined} />);
  expect(screen.queryByText("Say hello")).toBeNull();
  expect(screen.getByRole("status").textContent).toMatch(/loading/i);
  rerender(<CodeReview {...usual} />);
  expect(screen.getByText("Say hello", { exact: false })).toBeTruthy();
});
