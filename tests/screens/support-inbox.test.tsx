import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { SupportInbox } from "@/components/presets/support-inbox";
import type { InboxEvent, Question } from "@/components/presets/support-inbox-state";
import { Toaster } from "@/components/presets/toast";

// A large screen, where the answer is on the page and not in a sheet.
beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: /min-width|motion: reduce/.test(query), media: query, addEventListener() {}, removeEventListener() {} }));
});

const question: Question = {
  id: "zip",
  customer: "Marta Kowalski",
  subject: "The zip broke",
  channel: "email",
  state: "open",
  since: "2027-03-17T09:40",
  messages: [{ id: "m1", from: "Marta Kowalski", channel: "email", at: "2027-03-17T09:40", text: "Can you send a new one?" }],
};
const usual = { questions: [question], me: "Kit Moss", team: [{ name: "Kit Moss", status: "online" as const }], now: "2027-03-17T10:40" };
const box = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Answer to Marta Kowalski" });

test("sends the answer as the person who is signed in, and says so after the server did", async () => {
  let finish = () => {};
  const onSend = vi.fn((_: Question, __: string) => new Promise<void>((resolve) => (finish = resolve)));
  render(
    <>
      <SupportInbox {...usual} onSave={vi.fn().mockResolvedValue(undefined)} onSend={onSend} />
      <Toaster />
    </>,
  );
  await userEvent.type(box(), "It leaves today.");
  await userEvent.click(screen.getByRole("button", { name: /^Send(?! and)/ }));
  expect(onSend).toHaveBeenCalledOnce();
  const [sent, text] = onSend.mock.calls[0];
  expect(text).toBe("It leaves today.");
  expect(sent).toMatchObject({ id: "zip", owner: "Kit Moss", state: "answered" });
  expect(screen.queryByText("Sent to Marta Kowalski")).toBeNull();
  finish();
  expect((await screen.findAllByText("Sent to Marta Kowalski")).length).toBeGreaterThan(0);
});

test("when an answer did not go out, it says so and the text comes back", async () => {
  render(
    <>
      <SupportInbox
        {...usual}
        onSave={vi.fn()}
        onSend={() => {
          throw new Error("no");
        }}
      />
      <Toaster />
    </>,
  );
  await userEvent.type(box(), "It leaves today.");
  await userEvent.click(screen.getByRole("button", { name: /^Send(?! and)/ }));
  expect((await screen.findAllByText("Your answer to Marta Kowalski did not go out")).length).toBeGreaterThan(0);
  await userEvent.click(screen.getByRole("button", { name: /Marta Kowalski: The zip broke/ }));
  expect(box().value).toBe("It leaves today.");
});

test("an answer that arrives twice shows once", async () => {
  let tell: (event: InboxEvent) => void = () => {};
  const onListen = vi.fn((next: typeof tell) => ((tell = next), () => {}));
  render(<SupportInbox {...usual} onSave={vi.fn()} onSend={vi.fn()} onListen={onListen} />);
  const answered: InboxEvent = { type: "answered", id: "zip", message: { id: "m2", from: "Owen Adams", isTeam: true, channel: "email", at: "2027-03-17T10:41", text: "On its way." } };
  act(() => tell(answered));
  act(() => tell(answered));
  expect(screen.getAllByText("On its way.")).toHaveLength(1);
});

test("without questions it is loading, never made-up customers", () => {
  const { rerender } = render(<SupportInbox {...usual} questions={undefined} onSave={vi.fn()} onSend={vi.fn()} />);
  expect(screen.queryByText("Nobody is waiting")).toBeNull();
  rerender(<SupportInbox {...usual} questions={[]} onSave={vi.fn()} onSend={vi.fn()} />);
  expect(screen.getByText("Nobody is waiting")).toBeTruthy();
});
