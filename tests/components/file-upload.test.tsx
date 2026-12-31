import { act, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { expect, test, vi } from "vitest";
import { FileUpload, type Upload } from "@/components/presets/file-upload";

const file = (name: string) => new File(["text"], name, { type: "text/plain" });

test("a File in defaultFiles is sent by itself, and a saved one is not", async () => {
  const upload = vi.fn<Upload>(async ({ name }) => `id-${name}`);
  const change = vi.fn();
  render(
    <StrictMode>
      <FileUpload upload={upload} defaultFiles={[{ name: "old.txt", size: 10, result: "id-old" }, file("new.txt")]} onValueChange={change} />
    </StrictMode>,
  );
  await waitFor(() => expect(screen.getAllByRole("img", { name: "Uploaded" }).length).toBe(2));
  expect(upload.mock.calls.every(([{ name }]) => name === "new.txt")).toBe(true);
  expect(change).toHaveBeenLastCalledWith(["id-old", "id-new.txt"]);
});

test("leaving the page stops the files that still wait", async () => {
  const upload = vi.fn<Upload>((_, { signal }) => new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("stopped")))));
  const { unmount } = render(<FileUpload upload={upload} defaultFiles={["1", "2", "3", "4", "5"].map(file)} />);
  expect(upload).toHaveBeenCalledTimes(3);
  unmount();
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
  expect(upload).toHaveBeenCalledTimes(3);
});
