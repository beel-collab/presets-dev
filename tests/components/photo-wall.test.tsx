import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { PhotoWall } from "@/components/presets/photo-wall";
import Basic from "@/registry/examples/photo-wall/basic";
import Failed from "@/registry/examples/photo-wall/failed";

const photos = [
  { src: "/a.jpg", alt: "A boat", width: 300, height: 200 },
  { src: "/b.jpg", alt: "A long wall", width: 4000, height: 400 },
];

const usual = globalThis.IntersectionObserver;
afterEach(() => vi.stubGlobal("IntersectionObserver", usual));

/** Stands in for scrolling to the end. */
function watch() {
  const seen: (() => void)[] = [];
  class Observer {
    constructor(tell: (entries: object[]) => void) {
      seen.push(() => tell([{ isIntersecting: true }]));
    }
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal("IntersectionObserver", Observer);
  return () => act(async () => seen.at(-1)!());
}

test("each place has the shape of its picture, and a panorama is cut", () => {
  render(<PhotoWall photos={photos} label="Album" />);
  const [first, second] = screen.getAllByRole("listitem");
  expect(first.style.aspectRatio).toMatch(/^1\.5/);
  expect(second.style.aspectRatio).toMatch(/^2/);
});

test("loads more once at the end, and lets people try again after a failure", async () => {
  const scroll = watch();
  const onLoadMore = vi.fn().mockRejectedValueOnce(new Error("No connection"));
  render(<PhotoWall photos={photos} label="Album" hasMore onLoadMore={onLoadMore} />);
  await scroll();
  expect(onLoadMore).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("alert").textContent).toContain("did not load");
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Try again" })));
  expect(onLoadMore).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole("alert")).toBeNull();
});

test("a press shows the picture large, and an empty wall says so", async () => {
  const { rerender } = render(<PhotoWall photos={photos} label="Album" />);
  fireEvent.click(screen.getByRole("button", { name: "A long wall" }));
  expect(await screen.findByRole("dialog", { name: "Album" })).toBeTruthy();
  rerender(<PhotoWall photos={[]} label="Album" />);
  expect(screen.getByText("No pictures yet.")).toBeTruthy();
});

test("the examples render", () => {
  render(<><Basic /><Failed /></>);
  expect(screen.getAllByRole("img").length).toBe(12);
});
