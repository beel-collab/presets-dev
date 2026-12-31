import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ResponseFeedback } from "@/components/presets/response-feedback";

test("starts open and sends what is filled in", async () => {
  const onSend = vi.fn();
  render(<ResponseFeedback defaultOpen defaultValue={{ rating: "bad", reasons: ["Too long"], note: "Two lines" }} onSend={onSend} />);
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(onSend).toHaveBeenCalledExactlyOnceWith({ rating: "bad", reasons: ["Too long"], note: "Two lines" });
});

test("stays closed for a good rating", () => {
  render(<ResponseFeedback defaultOpen defaultValue={{ rating: "good", reasons: [], note: "" }} onSend={() => {}} />);
  expect(screen.queryByRole("button", { name: "Send" })).toBeNull();
});
