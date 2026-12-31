import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ConnectApps, type ConnectAppsProps, type ConnectServer } from "@/components/presets/connect-apps";
import type { ConnectableApp, Connection } from "@/components/presets/connect-apps-parts";

const no = () => Promise.reject(new Error("no"));
const app: ConnectableApp = { id: "chat", name: "Pebblechat", kind: "Messages", description: "Tells your team.", mark: null, tint: "blue", gets: ["Orders"], may: ["Write"], never: "Nothing else.", settings: [{ id: "refunds", label: "Refunds" }], stops: ["Messages"], stays: "Old ones stay." };
const connection: Connection = { by: "Lena Hoff", since: "3 March 2026", account: "Presets team", values: { refunds: false } };
const calls: ConnectServer = { connect: no, saveSetting: async () => {}, disconnect: async () => {} };
const usual: ConnectAppsProps = { apps: [app], connections: { chat: connection }, owner: "Presets", calls };
const isOn = () => screen.getByRole("switch", { name: "Refunds" }).getAttribute("aria-checked");
const open = () => userEvent.click(screen.getByRole("button", { name: "Pebblechat, settings" }));

test("an app counts as connected only when the visit ended well", async () => {
  const connect = vi.fn<ConnectServer["connect"]>().mockRejectedValueOnce(new Error("no")).mockResolvedValue({ status: "connected", connection });
  render(<ConnectApps {...usual} connections={{}} calls={{ ...calls, connect }} />);
  await userEvent.click(screen.getByRole("button", { name: "Connect Pebblechat" }));
  await userEvent.click(await screen.findByRole("button", { name: "Go to Pebblechat" }));
  expect(await screen.findByText("That didn’t work")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect((await screen.findAllByText(/^Pebblechat is connected/)).length).toBeGreaterThan(0);
  expect(connect.mock.calls[1][0]).toBe(app);
});

test("quick changes of a setting are saved in order, and the last one stays", async () => {
  const done: (() => void)[] = [];
  const saveSetting = vi.fn(() => new Promise<void>((resolve) => done.push(resolve)));
  render(<ConnectApps {...usual} calls={{ ...calls, saveSetting }} />);
  await open();
  await userEvent.click(await screen.findByRole("switch", { name: "Refunds" }));
  await userEvent.click(screen.getByRole("switch", { name: "Refunds" }));
  expect(saveSetting).toHaveBeenCalledTimes(1);
  done[0]();
  await vi.waitFor(() => expect(saveSetting).toHaveBeenCalledTimes(2));
  expect(saveSetting).toHaveBeenLastCalledWith(app, "refunds", false);
  done[1]();
  await vi.waitFor(() => expect(isOn()).toBe("false"));
});

test("a setting that was not saved goes back and says so", async () => {
  render(<ConnectApps {...usual} calls={{ ...calls, saveSetting: no }} />);
  await open();
  await userEvent.click(await screen.findByRole("switch", { name: "Refunds" }));
  expect(await screen.findByText("That didn’t save. Try again.")).toBeTruthy();
  expect(isOn()).toBe("false");
});

test("the same connections in a new object do not undo a setting", async () => {
  const { rerender } = render(<ConnectApps {...usual} />);
  await open();
  await userEvent.click(await screen.findByRole("switch", { name: "Refunds" }));
  await vi.waitFor(() => expect(isOn()).toBe("true"));
  rerender(<ConnectApps {...usual} connections={{ chat: connection }} />);
  expect(isOn()).toBe("true");
});

test("without connections it shows gray shapes", () => {
  render(<ConnectApps {...usual} connections={undefined} />);
  expect(screen.getByText("Loading your apps")).toBeTruthy();
});

test("something without a sign-in has its own words", async () => {
  const connect = () => new Promise<never>(() => {});
  const webhook = { ...app, name: "Webhook", visit: { before: "We send one test message.", button: "Send a test", waiting: "This page goes on when it answers." } };
  render(<ConnectApps {...usual} apps={[webhook]} connections={{}} calls={{ ...calls, connect }} />);
  await userEvent.click(screen.getByRole("button", { name: "Connect Webhook" }));
  expect(await screen.findByText(/^We send one test message\./)).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Send a test" }));
  expect(await screen.findByText("This page goes on when it answers.")).toBeTruthy();
  expect(screen.queryByText(/Sign in there/)).toBeNull();
});
