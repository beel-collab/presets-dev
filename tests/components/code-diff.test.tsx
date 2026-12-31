import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { CodeDiff } from "@/components/presets/code-diff";

const before = 'const tax = 0.19; // old\nreturn "a" + total;\n';
const after = 'const tax = 0.21; // old\nreturn "a" + total;\n';
const line = (container: HTMLElement, tag: string) => container.querySelector(tag)!;

test("colors the code and keeps every letter", () => {
  const { container, rerender } = render(<CodeDiff file="tax.ts" before={before} after={after} />);
  expect(line(container, "ins").textContent).toBe("const tax = 0.21; // old\n");
  expect(line(container, "del").textContent).toBe("const tax = 0.19; // old\n");
  expect([...container.querySelectorAll("ins .text-purple-ink")].map((part) => part.textContent)).toEqual(["const"]);
  expect(line(container, "ins .diff-word").textContent).toContain("21");
  rerender(<CodeDiff file="tax.md" before={before} after={after} />);
  expect(container.querySelector(".text-purple-ink")).toBeNull();
  expect(line(container, "ins").textContent).toBe("const tax = 0.21; // old\n");
});

test("accepting a change gives the new file", async () => {
  const onReview = vi.fn();
  render(<CodeDiff file="tax.ts" before={before} after={after} onReview={onReview} />);
  await userEvent.click(screen.getByRole("button", { name: "Accept" }));
  expect(onReview).toHaveBeenLastCalledWith({ text: after, left: 0 });
  await userEvent.click(screen.getByRole("button", { name: "Undo" }));
  expect(onReview).toHaveBeenLastCalledWith({ text: before, left: 1 });
});
