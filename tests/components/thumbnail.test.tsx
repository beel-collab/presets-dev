import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Thumbnail } from "@/components/presets/thumbnail";

test("shows the kind of file without a picture, and when the picture does not load", () => {
  const { container, rerender } = render(<Thumbnail name="plan.v2.PDF" />);
  expect(container.textContent).toBe("pdfplan.v2.PDF");
  rerender(<Thumbnail name="lake.png" src="/lake.png" alt="A lake" />);
  fireEvent.error(screen.getByRole("img", { name: "A lake" }));
  expect(screen.queryByRole("img")).toBeNull();
  expect(container.textContent).toBe("pngA lake");
  rerender(<Thumbnail name="lake.png" src="/other.png" alt="A lake" />);
  expect(screen.getByRole("img").getAttribute("src")).toBe("/other.png");
});

test("opens and removes with two buttons that are not in each other", async () => {
  const [onOpen, onRemove] = [vi.fn(), vi.fn()];
  render(<Thumbnail name="plan.pdf" onOpen={onOpen} onRemove={onRemove} />);
  await userEvent.click(screen.getByRole("button", { name: "Remove plan.pdf" }));
  expect([onOpen.mock.calls.length, onRemove.mock.calls.length]).toEqual([0, 1]);
  await userEvent.click(screen.getByRole("button", { name: "plan.pdf" }));
  expect(onOpen).toHaveBeenCalledOnce();
});

test("the ring goes away when the file has arrived", () => {
  const { rerender } = render(<Thumbnail name="a.zip" progress={0.4} />);
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("40");
  rerender(<Thumbnail name="a.zip" progress={1} />);
  expect(screen.queryByRole("progressbar")).toBeNull();
});
