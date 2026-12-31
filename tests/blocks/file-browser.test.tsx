import { act, render, renderHook, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { type BrowserFile, FileBrowser } from "@/components/presets/file-browser";
import { type FileChange, useFiles } from "@/components/presets/file-browser-state";

const list = (): BrowserFile[] => [
  { id: "bills", name: "Bills", isFolder: true, changed: "2027-03-10" },
  { id: "menu", name: "Menu.pdf", size: 10, changed: "2027-03-11" },
];
const quiet = () => Promise.resolve();
const nameOf = (files: BrowserFile[], id: string) => files.find((file) => file.id === id)?.name;

test("saves a new name, and an equal array from the parent does not undo it", async () => {
  const onSave = vi.fn(quiet);
  const { result, rerender } = renderHook(() => useFiles(list(), onSave, quiet));
  await act(async () => result.current.rename("menu", "Lunch.pdf"));
  expect(onSave).toHaveBeenCalledExactlyOnceWith({ type: "change", files: [expect.objectContaining({ id: "menu", name: "Lunch.pdf" })] });
  rerender();
  expect(nameOf(result.current.files, "menu")).toBe("Lunch.pdf");
});

test("a change that fails goes back, and the newer one after it stays", async () => {
  const onSave = vi.fn<(change: FileChange) => Promise<unknown>>().mockImplementationOnce(() => {
    throw new Error("no");
  });
  const { result } = renderHook(() => useFiles(list(), onSave, quiet));
  act(() => result.current.rename("menu", "First.pdf"));
  await act(async () => result.current.rename("menu", "Second.pdf"));
  expect(nameOf(result.current.files, "menu")).toBe("Second.pdf");
  expect(result.current.note?.isProblem).toBe(true);
  onSave.mockRejectedValueOnce(new Error("no"));
  await act(async () => result.current.remove(["menu"]));
  expect(nameOf(result.current.files, "menu")).toBe("Second.pdf");
});

test("a file that did not arrive says so, also when the upload breaks at once", async () => {
  const upload = vi.fn(() => {
    throw new Error("no");
  });
  const { result } = renderHook(() => useFiles(list(), quiet, upload));
  await act(async () => void result.current.upload([new File(["a"], "a.txt")], undefined, "2027-03-12"));
  expect(Object.values(result.current.sending)[0].failed).toBe(true);
});

test("opens when its folder is gone, and is loading without files", () => {
  const { rerender } = render(<FileBrowser files={list()} defaultFolder="gone" onSave={quiet} onUpload={quiet} />);
  expect(screen.getByRole("grid", { name: "Files" })).toBeTruthy();
  rerender(<FileBrowser onSave={quiet} onUpload={quiet} />);
  expect(screen.getByText("Loading")).toBeTruthy();
});
