import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { SupportWidget, type SupportWidgetProps } from "@/components/presets/support-widget";

const usual: SupportWidgetProps = {
  defaultOpen: true,
  articles: [{ id: "payout", title: "When do I get my money?", answer: "On Wednesday.", sections: [] }],
  talks: [{ id: "one", messages: [{ id: "m1", from: "person", text: "Hello?", at: "2026-03-10T10:00:00Z" }] }],
  team: { people: [{ name: "Paige Nash" }], hours: { days: [1], from: 8, to: 20, timeZone: "UTC" }, wait: 120 },
  email: "lena@presets.example",
  onSend: async () => {},
};
const open = async () => userEvent.click(await screen.findByRole("button", { name: /Hello\?/ }));

beforeEach(() => sessionStorage.clear());

test("a message that was not sent stays, and goes out again with the same id", async () => {
  const onSend = vi.fn<SupportWidgetProps["onSend"]>().mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
  render(<SupportWidget {...usual} onSend={onSend} />);
  await open();
  await userEvent.type(await screen.findByRole("textbox"), "Is anybody there?{Enter}");
  expect(onSend).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ talk: "one", text: "Is anybody there?", email: "lena@presets.example" }));
  await userEvent.click(await screen.findByRole("button", { name: /again/i }));
  expect(onSend).toHaveBeenCalledTimes(2);
  expect(onSend.mock.calls[1][0].id).toBe(onSend.mock.calls[0][0].id);
});

test("without conversations it shows that they load, never made-up ones", async () => {
  render(<SupportWidget {...usual} talks={undefined} />);
  expect((await screen.findAllByText(/loading/i)).length).toBeGreaterThan(0);
  expect(screen.queryByText(/Paige Nash.*sent/)).toBeNull();
});
