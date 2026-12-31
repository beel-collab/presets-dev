import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, test, vi } from "vitest";
import { InstallSnippet } from "@/components/presets/install-snippet";
import Basic from "@/registry/examples/install-snippet/basic";
import Dev from "@/registry/examples/install-snippet/dev";

const commands = () => screen.getAllByRole("group", { name: "Command" }).map((command) => command.textContent);
const choose = (name: string) => fireEvent.click(screen.getAllByRole("radio", { name })[0]);

beforeEach(() => {
  render(<InstallSnippet script="reset" />);
  choose("npm");
  document.body.innerHTML = "";
});

test("one choice changes all commands on the page and is remembered", () => {
  render(<Basic />);
  expect(commands()).toEqual(["npm install @base-ui/react class-variance-authority", "npx shadcn init", "npm run dev"]);
  choose("pnpm");
  expect(commands()).toEqual(["pnpm add @base-ui/react class-variance-authority", "pnpm dlx shadcn init", "pnpm dev"]);
  expect(localStorage.getItem("package-manager")).toBe("pnpm");
});

test("follows another tab, and does not break on an unknown value", () => {
  render(<Dev />);
  localStorage.setItem("package-manager", "bun");
  act(() => void dispatchEvent(new StorageEvent("storage")));
  expect(commands()[0]).toMatch(/^bun add -d /);
  localStorage.setItem("package-manager", "other");
  act(() => void dispatchEvent(new StorageEvent("storage")));
  expect(commands()[0]).toMatch(/^npm install -D /);
});

test("still works where nothing can be saved", () => {
  const blocked = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  render(<Dev />);
  choose("yarn");
  expect(commands()[0]).toMatch(/^yarn add -D /);
  blocked.mockRestore();
});

test("copies the whole command", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
  render(<InstallSnippet run="shadcn init" />);
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Copy the command" })));
  expect(writeText).toHaveBeenCalledWith("npx shadcn init");
  vi.unstubAllGlobals();
});

test("the server draws npm", () => {
  localStorage.setItem("package-manager", "bun");
  expect(renderToString(<InstallSnippet script="dev" />)).toContain("npm run");
});
