import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Contact } from "@/components/presets/contact";
import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { timeAt } from "@/components/presets/contact-offices";
import Channels from "@/registry/examples/contact/channels";
import Offices from "@/registry/examples/contact/offices";

const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name);
async function fill() {
  await userEvent.type(field("Name"), "Lena Hoff");
  await userEvent.type(field("Email"), "lena@presets.example");
  await userEvent.type(field("Message"), "Do you ship to Oslo?");
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
}

test("sends the message once, and says so after it was sent", async () => {
  let finish = () => {};
  const onSend = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  const { container } = render(<Contact onSend={onSend} />);
  await fill();
  // Enter in a field sends the form again.
  fireEvent.submit(container.querySelector("form")!);
  expect(onSend).toHaveBeenCalledExactlyOnceWith({ name: "Lena Hoff", email: "lena@presets.example", message: "Do you ship to Oslo?", answers: {} });
  expect(screen.queryByText("Message sent")).toBeNull();
  finish();
  expect(await screen.findByText("Message sent")).toBeTruthy();
});

test("your own fields arrive as answers", async () => {
  const onSend = vi.fn(async () => {});
  render(<Contact onSend={onSend}><Field name="guests"><FieldLabel>Guests</FieldLabel><Input /></Field></Contact>);
  await userEvent.type(field("Guests"), "14");
  await fill();
  expect(await screen.findByText("Message sent")).toBeTruthy();
  expect(onSend).toHaveBeenCalledWith(expect.objectContaining({ name: "Lena Hoff", answers: { guests: "14" } }));
});

test.each([
  ["a message", async () => "We are closed today.", /^We are closed today/],
  ["an error", () => Promise.reject(new Error("no")), /^We couldn’t send your message/],
])("%s from the server is shown, and nothing typed is lost", async (_, onSend, text) => {
  render(<Contact onSend={onSend} />);
  await fill();
  expect(await screen.findByText(text)).toBeTruthy();
  expect(field("Message").value).toBe("Do you ship to Oslo?");
});

test("an office is open only in its own hours, from Monday to Friday", () => {
  const at = (time: string, timeZone: string) => timeAt(Date.parse(time) / 60000, { timeZone });
  // The same moment on a Tuesday: afternoon in Oslo, before the day starts in New York.
  expect(at("2026-12-29T13:05:00Z", "Europe/Oslo")).toEqual({ clock: "14:05", isOpen: true });
  expect(at("2026-12-29T13:05:00Z", "America/New_York")).toEqual({ clock: "8:05", isOpen: false });
  expect(at("2026-12-29T16:00:00Z", "Europe/Oslo").isOpen).toBe(false);
  expect(at("2026-12-26T13:05:00Z", "Europe/Oslo").isOpen).toBe(false);
});

test("the other layouts link to the phone, the mailbox and the map", () => {
  render(<><Channels /><Offices /></>);
  expect(screen.getByRole("link", { name: "hello@presets.example" }).getAttribute("href")).toBe("mailto:hello@presets.example");
  expect(screen.getByRole("link", { name: "+351 21 555 0140" }).getAttribute("href")).toBe("tel:+351215550140");
  expect(screen.getByRole("link", { name: "Open the map of Lisbon" })).toBeTruthy();
});
