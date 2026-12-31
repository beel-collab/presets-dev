import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ToolServers } from "@/components/presets/tool-servers";
import { ConnectError, type ServerTool, type ToolServer, type ToolServerCalls } from "@/components/presets/tool-servers-types";

const no = () => Promise.reject(new Error("no"));
const tool: ServerTool = { name: "refund", title: "Give money back", description: "Pays an order back.", kind: "danger", mode: "ask" };
const server: ToolServer = { id: "orders", name: "Shop orders", address: "https://tools.example/mcp", tools: [tool] };
const calls: ToolServerCalls = { connect: no, saveModes: async () => {}, remove: async () => {} };
const choice = (name: string) => within(screen.getByRole("radiogroup", { name: "Give money back" })).getByRole("radio", { name });
const isOn = (name: string) => choice(name).getAttribute("aria-checked");

test("a choice that was not saved goes back, and the page says so", async () => {
  const saveModes = vi.fn(no);
  render(<ToolServers servers={[server]} calls={{ ...calls, saveModes }} />);
  await userEvent.click(choice("Allow"));
  expect(await screen.findByText("Your last choice was not saved. Try again.")).toBeTruthy();
  expect(saveModes).toHaveBeenCalledExactlyOnceWith("orders", ["refund"], "allow");
  expect(isOn("Ask")).toBe("true");
});

test("two quick choices are saved in order, and when both fail the first one does not stay", async () => {
  const fails: (() => void)[] = [];
  const saveModes = vi.fn(() => new Promise((_, reject) => fails.push(() => reject(new Error("no")))));
  render(<ToolServers servers={[server]} calls={{ ...calls, saveModes }} />);
  await userEvent.click(choice("Allow"));
  await userEvent.click(choice("Off"));
  expect(saveModes).toHaveBeenCalledTimes(1);
  fails[0]();
  await vi.waitFor(() => expect(saveModes).toHaveBeenCalledTimes(2));
  fails[1]();
  expect(await screen.findByText("Your last choice was not saved. Try again.")).toBeTruthy();
  expect(isOn("Ask")).toBe("true");
});

test("the same servers in a new list do not undo a choice", async () => {
  const { rerender } = render(<ToolServers servers={[server]} calls={calls} />);
  await userEvent.click(choice("Off"));
  rerender(<ToolServers servers={[{ ...server }]} calls={calls} />);
  expect(isOn("Off")).toBe("true");
});

test("a new server that does not connect says why, and one that does starts with asking", async () => {
  const connect = vi.fn<ToolServerCalls["connect"]>().mockRejectedValueOnce(new ConnectError({ step: 0, title: "Nothing answers here", help: "Look again." }));
  connect.mockResolvedValue({ id: "new", name: "Pages", tools: [{ ...tool, mode: "allow" }] });
  render(<ToolServers servers={[]} calls={{ ...calls, connect }} />);
  await userEvent.click(screen.getByRole("button", { name: "Add server" }));
  await userEvent.type(await screen.findByRole("textbox", { name: "Address" }), "pages.example/mcp");
  await userEvent.click(screen.getByRole("button", { name: "Connect" }));
  expect(await screen.findByText("Nothing answers here")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("tab", { name: /^Pages/ })).toBeTruthy();
  expect(connect.mock.calls[1][0].address).toBe("https://pages.example/mcp");
  expect(isOn("Ask")).toBe("true");
});

test("without servers it shows gray shapes", () => {
  render(<ToolServers calls={calls} />);
  expect(screen.getByText("Loading the servers")).toBeTruthy();
});

test("opens the server that needs help from the start", () => {
  const broken: ToolServer = { ...server, id: "data", name: "Test database", problem: { step: 0, title: "It did not answer", help: "Try again." } };
  render(<ToolServers servers={[server, broken]} calls={calls} defaultServer="data" />);
  expect(screen.getByRole("tab", { name: /Test database/ }).getAttribute("aria-selected")).toBe("true");
  expect(screen.getByText("It did not answer")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
});
