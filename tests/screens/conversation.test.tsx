import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { Conversation } from "@/components/presets/conversation";
import { type Entry, waitsSince } from "@/components/presets/conversation-state";
import { Toaster } from "@/components/presets/toast";

// A large screen, where the answer is on the page and not in a sheet.
beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: /min-width|motion: reduce/.test(query), media: query, addEventListener() {}, removeEventListener() {} }));
});

const entry = (id: string, at: string, part: Partial<Entry> = {}): Entry => ({ id, kind: "message", from: "Marta Kowalski", channel: "email", at, text: `Text ${id}`, ...part });
const usual = {
  subject: "New tent",
  customer: { name: "Marta Kowalski", city: "Gdynia", since: "Customer since 2024", email: "marta@kowalski.example", phone: "" },
  orders: [],
  talk: { owner: "Kit Moss", state: "open" as const },
  entries: [entry("ask", "2027-03-17T10:12")],
  me: "Kit Moss",
  team: [{ name: "Kit Moss", status: "online" as const }],
  now: "2027-03-17T10:40",
};
const box = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Answer to Marta" });

test("sends what people wrote, as the person who is signed in", async () => {
  const onSend = vi.fn().mockResolvedValue(undefined);
  render(<Conversation {...usual} onSend={onSend} onSave={vi.fn()} />);
  await userEvent.type(box(), "It leaves today.");
  await userEvent.click(screen.getByRole("button", { name: /^Send email/ }));
  expect(onSend).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ kind: "message", from: "Kit Moss", text: "It leaves today.", at: usual.now }));
});

test("when it did not go out, it says so and the text is back in the box", async () => {
  render(
    <>
      <Conversation {...usual} onSend={() => Promise.reject(new Error("no"))} onSave={vi.fn()} />
      <Toaster />
    </>,
  );
  await userEvent.type(box(), "It leaves today.");
  await userEvent.click(screen.getByRole("button", { name: /^Send email/ }));
  expect((await screen.findAllByText("Your answer to Marta did not go out")).length).toBeGreaterThan(0);
  expect(box().value).toBe("It leaves today.");
  expect(screen.getByText(/Waits for 28 min/)).toBeTruthy();
});

test("the button for a draft is only there when somebody can write one", () => {
  const { rerender } = render(<Conversation {...usual} onSend={vi.fn()} onSave={vi.fn()} />);
  expect(screen.queryByRole("button", { name: "Write a draft" })).toBeNull();
  rerender(<Conversation {...usual} onSend={vi.fn()} onSave={vi.fn()} onDraft={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Write a draft" })).toBeTruthy();
});

test("counts the waiting time from the first message after the last answer", () => {
  const answer = entry("answer", "2027-03-17T09:00", { isTeam: true });
  const note = entry("note", "2027-03-17T09:30", { isTeam: true, kind: "note" });
  expect(waitsSince([entry("a", "2027-03-17T08:00"), answer, entry("b", "2027-03-17T09:10"), note, entry("c", "2027-03-17T10:00")])).toBe("2027-03-17T09:10");
  expect(waitsSince([answer])).toBeUndefined();
});

test("without a customer it is loading", () => {
  render(<Conversation {...usual} customer={undefined} onSend={vi.fn()} onSave={vi.fn()} />);
  expect(screen.getByText("Loading")).toBeTruthy();
});
