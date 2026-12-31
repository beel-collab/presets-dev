import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ToolCall, ToolCallGroup } from "@/components/presets/tool-call";

test("the result shows without opening the call", () => {
  render(<ToolCall label="Searched orders" result="18 are late." output={{ late: 18 }} />);
  expect(screen.getByText("18 are late.").closest("[hidden]")).toBeNull();
  expect(screen.getByText("18").closest("[hidden]")).not.toBeNull();
});

test("a failed call in a group says why and can run again", async () => {
  const onRetry = vi.fn();
  const call = { id: "a", label: "Checked the stock", result: "All there.", error: "No answer.", onRetry };
  const { rerender } = render(<ToolCallGroup defaultOpen calls={[{ ...call, status: "failed" }]} />);
  expect(screen.getByText("No answer.")).toBeTruthy();
  expect(screen.queryByText("All there.")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Try again: Checked the stock" }));
  expect(onRetry).toHaveBeenCalledOnce();
  expect(document.activeElement?.getAttribute("data-slot")).toBe("tool-call");
  rerender(<ToolCallGroup defaultOpen calls={[{ ...call, status: "done" }]} />);
  expect(screen.getByText("All there.")).toBeTruthy();
  expect(screen.queryByText("No answer.")).toBeNull();
  expect(screen.queryByRole("button", { name: /Try again/ })).toBeNull();
});

test("a closed group shows the logos of its tools, and says the state in words", () => {
  const calls = [1, 2, 3, 4, 5].map((id) => ({ id: `${id}`, label: `Call ${id}`, icon: <svg data-logo={id} /> }));
  const { container } = render(<ToolCallGroup label="Used 5 tools" calls={calls} />);
  const trigger = container.querySelector("button")!;
  expect(trigger.querySelectorAll("[data-logo]")).toHaveLength(4);
  expect(trigger.textContent).toContain("Done: Used 5 tools");
});
