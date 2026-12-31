import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { type Invite, InvitePeople } from "@/components/presets/invite-people";

Element.prototype.animate = () => ({ cancel() {} }) as unknown as Animation;

const here = ["lena@presets.example"];
const waiting: Invite[] = [{ email: "tom@presets.example", role: "Guest", sent: "2026-12-04" }];
const usual = { here, waiting, seats: 5 };
const write = (text: string) => userEvent.type(screen.getByRole("textbox"), text);
const send = () => userEvent.click(screen.getByRole("button", { name: /^Send/ }));

test("sends the emails with the role, and lists them only after that", async () => {
  let finish = (): void => {};
  const onSend = vi.fn(() => new Promise<string[]>((resolve) => (finish = () => resolve([]))));
  render(<InvitePeople {...usual} onSend={onSend} />);
  await write("nina@presets.example ");
  await send();
  expect(onSend).toHaveBeenCalledExactlyOnceWith(["nina@presets.example"], "Member");
  expect(screen.queryByText("1 invite sent.")).toBeNull();
  finish();
  expect(await screen.findByText("1 invite sent.")).toBeTruthy();
  // Nobody could take them back.
  expect(screen.queryByRole("button", { name: /^Take back/ })).toBeNull();
});

test("says when nothing was sent, and keeps the emails", async () => {
  render(<InvitePeople {...usual} onSend={() => { throw new Error("no"); }} />);
  await write("nina@presets.example ");
  await send();
  expect(await screen.findByText(/The invites were not sent/)).toBeTruthy();
  expect(screen.getByText("nina@presets.example")).toBeTruthy();
});

test("shows an invite once when the new list comes before the answer, and keeps what people type", async () => {
  const { rerender } = render(<InvitePeople {...usual} onSend={vi.fn()} />);
  const onSend = async () => {
    rerender(<InvitePeople {...usual} waiting={[{ email: "nina@presets.example", role: "Member" }, ...waiting]} onSend={onSend} />);
    return ["BAD@presets.example"];
  };
  rerender(<InvitePeople {...usual} waiting={[...waiting]} onSend={onSend} />);
  await write("nina@presets.example bad@presets.example ");
  await send();
  expect(await screen.findByText("1 invite sent.")).toBeTruthy();
  expect(document.querySelectorAll("li[data-email]")).toHaveLength(2);
  expect(screen.getByText(/We could not reach BAD@presets.example/)).toBeTruthy();
});
