import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { WebhookTester, type WebhookTesterProps } from "@/components/presets/webhook-tester";
import type { WebhookRequest, WebhookTry } from "@/components/presets/webhook-tester-words";

const back = (code: number): Omit<WebhookTry, "number"> => ({ id: "msg_1", event: "order.paid", url: "https://shop.example/hooks", sent: { headers: [], body: "{}" }, times: { find: 1, connect: 1, secure: 1, send: 1, wait: 5, read: 1 }, answer: { code, headers: [], body: "" } });
const usual: WebhookTesterProps = { url: "https://shop.example/hooks", events: [{ name: "order.paid", when: "Somebody paid", data: { total: 12 } }], onSend: async () => back(200) };
const send = () => userEvent.dblClick(screen.getByRole("button", { name: "Send test event" }));

test("sends what people see, once, and shows the real answer only when it is there", async () => {
  let finish = () => {};
  const onSend = vi.fn((request: WebhookRequest) => (void request, new Promise<Omit<WebhookTry, "number">>((resolve) => (finish = () => resolve(back(404))))));
  render(<WebhookTester {...usual} onSend={onSend} />);
  await send();
  expect(onSend).toHaveBeenCalledExactlyOnceWith({ url: "https://shop.example/hooks", event: "order.paid", data: '{\n  "total": 12\n}', headers: [], wrongSignature: false });
  expect(screen.getByText("On its way")).toBeTruthy();
  finish();
  expect(await screen.findByText("The server runs, but nothing is at this address")).toBeTruthy();
});

test("says when it could not be sent, and keeps the address", async () => {
  render(<WebhookTester {...usual} url="" onSend={() => { throw new Error("no"); }} />);
  await userEvent.type(screen.getByRole("textbox", { name: "Address" }), "https://other.example/new");
  await send();
  expect((await screen.findByRole("alert")).textContent).toContain("We could not send it.");
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Address" }).value).toBe("https://other.example/new");
});

test("when the last try had an event that is gone, it sends the data that is on the page", async () => {
  const onSend = vi.fn(usual.onSend);
  render(<WebhookTester {...usual} tries={[{ ...back(200), number: 1, event: "old.event" }]} onSend={onSend} />);
  const shown = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Data" }).value;
  await send();
  expect(onSend.mock.calls[0][0]).toMatchObject({ event: "order.paid", data: shown });
});

test("starts empty without tries", () => {
  render(<WebhookTester {...usual} />);
  expect(screen.getByText("Nothing was sent yet")).toBeTruthy();
});
