import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AvatarUpload } from "@/components/presets/avatar-upload";

beforeEach(() => {
  URL.createObjectURL = () => "blob:photo";
  URL.revokeObjectURL = () => {};
  HTMLImageElement.prototype.decode = async () => {};
  Object.defineProperty(HTMLImageElement.prototype, "naturalWidth", { configurable: true, value: 800 });
  Object.defineProperty(HTMLImageElement.prototype, "naturalHeight", { configurable: true, value: 600 });
});
afterEach(() => vi.unstubAllGlobals());

const never = () => new Promise<string>(() => {});

test("a photo to start with opens to be moved, and does not take the focus", async () => {
  vi.stubGlobal("fetch", async () => ({ ok: true, blob: async () => new Blob(["photo"]) }));
  render(<AvatarUpload upload={never} startWith="/photo.jpg" />);
  await screen.findByRole("button", { name: "Save photo" });
  expect(document.activeElement).toBe(document.body);
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.getByRole("button", { name: "Upload photo" })).toBeTruthy();
});

test("a photo people choose gets the focus, and the photo to start with does not replace it", async () => {
  let answer: (value: unknown) => void = () => {};
  vi.stubGlobal("fetch", () => new Promise((resolve) => (answer = resolve)));
  const { container } = render(<AvatarUpload upload={never} startWith="/photo.jpg" />);
  fireEvent.change(container.querySelector("input[type=file]")!, { target: { files: [new File(["mine"], "mine.jpg")] } });
  const photo = await screen.findByRole("application");
  await waitFor(() => expect(document.activeElement).toBe(photo));
  fireEvent.keyDown(photo, { key: "+" });
  const place = photo.querySelector<HTMLElement>("img:last-of-type")!.style.transform;
  answer({ ok: true, blob: async () => new Blob(["other"]) });
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
  expect(place).toContain("scale(1.2)");
  expect(photo.querySelector<HTMLElement>("img:last-of-type")!.style.transform).toBe(place);
});
