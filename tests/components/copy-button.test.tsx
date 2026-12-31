import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { CopyButton } from "@/components/presets/copy-button";
import Basic from "@/registry/examples/copy-button/basic";

test("says Copied after it copied, and keeps its name", async () => {
  const user = userEvent.setup();
  const onCopied = vi.fn();
  const { container } = render(
    <CopyButton value="https://presets.example" onCopied={onCopied}>
      Copy link
    </CopyButton>,
  );
  expect(container.querySelector("[data-copied]")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Copy link" }));
  expect(await navigator.clipboard.readText()).toBe("https://presets.example");
  expect(container.querySelector("[data-copied]")).not.toBeNull();
  expect(screen.getByRole("button", { name: "Copy link" })).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("Copied");
  expect(onCopied).toHaveBeenCalledOnce();
});

test("your own way to copy is used, and when it fails people get the text", async () => {
  const user = userEvent.setup();
  const write = vi.fn(async () => {});
  const { rerender } = render(<CopyButton value="north-star" write={write} />);
  await user.click(screen.getByRole("button", { name: "Copy" }));
  expect(write).toHaveBeenCalledWith("north-star");
  expect(screen.getByRole("status").textContent).toBe("Copied");
  rerender(<CopyButton value="north-star" write={() => Promise.reject(new Error("blocked"))} />);
  await user.click(screen.getByRole("button", { name: "Copy" }));
  const box = await screen.findByRole<HTMLTextAreaElement>("textbox", { name: "Text to copy" });
  await waitFor(() => expect(document.activeElement).toBe(box));
  expect(box.selectionEnd).toBe("north-star".length);
});

test("the example shows both ways", async () => {
  const user = userEvent.setup();
  render(<Basic />);
  await user.click(screen.getByRole("radio", { name: "It is blocked" }));
  await user.click(screen.getByRole("button", { name: "Copy link" }));
  expect(await screen.findByText("Your browser blocked copying")).toBeTruthy();
});
