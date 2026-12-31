import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Redaction } from "@/components/presets/redaction";
import { type PrivatePart, putBack, safeText } from "@/components/presets/redaction-text";
import Basic from "@/registry/examples/redaction/basic";
import NothingFound from "@/registry/examples/redaction/nothing-found";

const text = "Lena Hoff paid with 4242. Ask Owen, or lena hoff.";
const parts: PrivatePart[] = [
  { from: 0, to: 9, kind: "Name" },
  { from: 20, to: 24, kind: "Card", always: true },
  { from: 30, to: 34, kind: "Name" },
  { from: 39, to: 48, kind: "Name" },
];
const send = () => userEvent.click(screen.getByRole("button", { name: /^Send/ }));

test("the same words get the same label, and come back into the answer", () => {
  const safe = safeText(text, parts);
  expect(safe.text).toBe("[Name 1] paid with [Card 1]. Ask [Name 2], or [Name 1].");
  expect(putBack("Dear [Name 1], [Name 9] and [Card 1]", safe.originals)).toBe("Dear Lena Hoff, [Name 9] and 4242");
});

test("parts that overlap never leave a piece of the words behind", () => {
  expect(safeText("Lena Hoff here", [{ from: 0, to: 4, kind: "Name", hidden: false }, { from: 2, to: 9, kind: "Name" }]).text).toBe("[Name 1] here");
});

test("people show a part, hide more words, and what is sent follows", async () => {
  const onSend = vi.fn();
  render(<Redaction text={text} defaultParts={parts} onSend={onSend} />);
  await userEvent.click(screen.getByRole("switch", { name: "Hide Lena Hoff" }));
  await userEvent.click(screen.getByRole("button", { name: "Card 1, hidden" }));
  const field = screen.getByRole("textbox", { name: "Hide more words" });
  await userEvent.type(field, "paris{Enter}");
  expect(screen.getByText("“paris” is not in your text.")).toBeTruthy();
  await userEvent.clear(field);
  await userEvent.type(field, "PAID{Enter}");
  await send();
  expect(onSend.mock.lastCall![0]).toEqual({ text: "Lena Hoff [Private 1] with [Card 1]. Ask [Name 2], or lena hoff.", originals: { "[Private 1]": "paid", "[Card 1]": "4242", "[Name 2]": "Owen" } });
});

test("a failure keeps the choices", async () => {
  render(<Redaction text={text} defaultParts={parts} onSend={() => Promise.reject(new Error("no"))} />);
  await userEvent.click(screen.getByRole("switch", { name: "Hide Owen" }));
  await send();
  expect((await screen.findByRole("alert")).textContent).toContain("It was not sent");
  expect(screen.getByRole("switch", { name: "Hide Owen" }).getAttribute("aria-checked")).toBe("false");
});

test("the examples open", () => {
  render(<><Basic /><NothingFound /></>);
  expect(screen.getAllByRole("button", { name: "Name 1, hidden" })).toHaveLength(2);
  expect(screen.getByText("No private words found")).toBeTruthy();
});
