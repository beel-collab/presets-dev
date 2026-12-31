import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { findLinks, LinkPreview } from "@/components/presets/link-preview";
import Basic from "@/registry/examples/link-preview/basic";
import States from "@/registry/examples/link-preview/states";
import Text from "@/registry/examples/link-preview/text";

test("it finds links without the dot behind them, each one once", () => {
  expect(findLinks("See https://a.example/b. Or (https://a.example/b), and http://c.example?x=1!")).toEqual(["https://a.example/b", "http://c.example?x=1"]);
});

test("a pasted link gets a preview, and the X removes only the preview", async () => {
  const user = userEvent.setup();
  render(<Basic />);
  const box = screen.getByRole<HTMLTextAreaElement>("textbox");
  await user.clear(box);
  box.focus();
  await user.paste("Read this: https://blog.presets.example/faster-builds");
  expect(await screen.findByText(/^How we made builds three/, undefined, { timeout: 3000 })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Remove the preview" }));
  expect(screen.queryByText(/^How we made builds three/)).toBeNull();
  expect(box.value).toContain("faster-builds");
});

test("without a preview the address stays a link, and people can try again", async () => {
  const load = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ title: "Summer party" });
  render(<LinkPreview url="https://old.example/party" load={load} />);
  await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
  expect((await screen.findByRole("link", { name: /Summer party/ })).getAttribute("href")).toBe("https://old.example/party");
  expect(load).toHaveBeenCalledTimes(2);
});

test("a script is never a link, and a broken picture gives way to a letter", () => {
  const { container, rerender } = render(<LinkPreview url="javascript:alert(1)" info={{ title: "Click me" }} />);
  expect(container.innerHTML).toBe("");
  rerender(<LinkPreview url="https://a.example" info={{ title: "A", site: "Boats", picture: "https://a.example/gone.jpg" }} />);
  fireEvent.error(container.querySelector("img")!);
  expect(container.querySelector("img")).toBeNull();
  expect(screen.getByText("B")).toBeTruthy();
});

test("the other examples render", async () => {
  render(<Text />);
  render(<States />);
  await waitFor(() => expect(screen.getByText(/This page has no preview/)).toBeTruthy());
});
