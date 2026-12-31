import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { EmptyPicture } from "@/components/presets/empty-picture";
import Basic from "@/registry/examples/empty-picture/basic";
import States from "@/registry/examples/empty-picture/states";
import Search from "@/registry/examples/empty-picture/search";

test("draws another picture for each kind, hidden from screen readers", () => {
  const { container } = render(<Basic />);
  const pictures = [...container.querySelectorAll("[data-slot=empty-picture]")];
  expect(new Set(pictures.map((picture) => picture.innerHTML)).size).toBe(6);
  expect(pictures.every((picture) => picture.getAttribute("aria-hidden") === "true")).toBe(true);
});

test("a size in className replaces its own size", () => {
  const { container } = render(<EmptyPicture kind="offline" className="w-72" />);
  expect(container.firstElementChild?.getAttribute("class")).not.toContain("w-64");
});

test("shows the words from the app inside the picture", () => {
  const { container } = render(<EmptyPicture kind="not-found" text="presets.dev/old" />);
  expect(container.textContent).toContain("presets.dev/old");
});

test("the way back in the search example shows the list and puts the focus in the field", () => {
  render(<Search />);
  fireEvent.click(screen.getByRole("button", { name: "Show all notes" }));
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
  expect(document.activeElement).toBe(screen.getByRole("searchbox"));
});

test("one list shows each of its states, and trying again keeps the focus", () => {
  vi.useFakeTimers();
  const { container } = render(<States />);
  const kind = () => container.querySelector<HTMLElement>("[data-slot=empty-picture]")?.dataset.kind;
  fireEvent.click(screen.getByRole("radio", { name: "Empty" }));
  expect(kind()).toBe("all-done");
  fireEvent.click(screen.getByRole("radio", { name: "Error" }));
  expect(kind()).toBe("error");
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(kind()).toBe("loading");
  expect(document.activeElement?.textContent).toBe("Reviews for you");
  act(() => vi.advanceTimersByTime(3000));
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  vi.useRealTimers();
});
