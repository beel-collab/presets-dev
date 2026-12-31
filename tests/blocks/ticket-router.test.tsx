import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { TicketRouter, type RouterTicket } from "@/components/presets/ticket-router";
import Basic from "@/registry/examples/ticket-router/basic";
import Empty from "@/registry/examples/ticket-router/empty";

const teams = [
  { id: "a", name: "Payments" },
  { id: "b", name: "Delivery" },
];
const tickets: RouterTicket[] = [
  { id: "1", subject: "Two things", from: "Lena", text: "Text one", team: null, sure: 0.4, why: "Not clear.", guesses: [{ team: "b", sure: 0.4 }] },
  { id: "2", subject: "Invoice", from: "Owen", text: "Text two", team: "a", sure: 0.95, why: "It asks for an invoice." },
];
const column = (name: string) => within(screen.getByRole("region", { name }));
const button = (name: string | RegExp) => screen.getByRole("button", { name });

test("the examples open", () => {
  render(<Basic />);
  render(<Empty />);
  expect(screen.getByText("8 messages, 2 wait for you")).toBeTruthy();
  expect(screen.getByText("No messages yet")).toBeTruthy();
});

test("the one that waits comes first, with the best guess in front", async () => {
  const onMove = vi.fn(async () => ({ lesson: { id: "l", text: "Two things go to Delivery." } }));
  render(<TicketRouter teams={teams} tickets={tickets} onMove={onMove} onForget={vi.fn(async () => {})} />);
  expect(screen.getByText("Text one")).toBeTruthy();
  const choices = within(screen.getByRole("group", { name: "Give it to a team" })).getAllByRole("button");
  expect(choices.map(({ textContent }) => textContent)).toEqual(["Move to Delivery40%", "Payments"]);
  await userEvent.click(choices[0]);
  expect(onMove).toHaveBeenCalledExactlyOnceWith("1", "b");
  expect(column("Delivery").getByText("Two things")).toBeTruthy();
  expect(await screen.findByText("It learned: Two things go to Delivery.")).toBeTruthy();
  await userEvent.click(button(/^Forget/));
  expect(screen.queryByText("Two things go to Delivery.")).toBeNull();
  expect(document.activeElement?.textContent).toBe("Two things");
});

test("moves a wrong one, and undo puts it back", async () => {
  const onMove = vi.fn(async () => {});
  render(<TicketRouter teams={teams} tickets={tickets} onMove={onMove} />);
  await userEvent.click(button(/^Invoice/));
  expect(screen.getByText("It asks for an invoice.")).toBeTruthy();
  await userEvent.click(within(screen.getByRole("group", { name: "Move it to another team" })).getByRole("button", { name: "Delivery" }));
  expect(column("Delivery").getByText("By a person")).toBeTruthy();
  await userEvent.click(button("Undo"));
  expect(onMove.mock.calls).toEqual([["2", "b"], ["2", "a"]]);
  expect(column("Payments").getByText("95% sure")).toBeTruthy();
  expect(screen.getByText("Went to Payments")).toBeTruthy();
});

test("a move that failed goes back, and says so", async () => {
  render(<TicketRouter teams={teams} tickets={tickets} onMove={() => { throw new Error("no"); }} />);
  await userEvent.click(button(/^Move to Delivery/));
  expect((await screen.findByText("It was not moved. Try again."))).toBeTruthy();
  expect(column("Not sure").getByText("Two things")).toBeTruthy();
});

test("undo and the lesson stay when the server has the move too", async () => {
  const onMove = vi.fn(async () => ({ lesson: { id: "l", text: "A lesson." } }));
  const { rerender } = render(<TicketRouter teams={teams} tickets={tickets} onMove={onMove} />);
  await userEvent.click(button(/^Move to Delivery/));
  rerender(<TicketRouter teams={teams} tickets={[{ ...tickets[0], team: "b" }, tickets[1]]} onMove={onMove} />);
  expect(screen.getByText("Moved to Delivery")).toBeTruthy();
  await userEvent.click(button("Undo"));
  expect(onMove).toHaveBeenLastCalledWith("1", null);
  expect(column("Not sure").getByText("Two things")).toBeTruthy();
  expect(screen.queryByText("A lesson.")).toBeNull();
});

test("the server has the last word, and a team that is gone hides nothing", async () => {
  const { rerender } = render(<TicketRouter teams={teams} tickets={tickets} onMove={vi.fn(async () => {})} />);
  await userEvent.click(button(/^Move to Delivery/));
  // The same messages in a new list change nothing.
  rerender(<TicketRouter teams={teams} tickets={structuredClone(tickets)} onMove={vi.fn()} />);
  expect(column("Delivery").getByText("Two things")).toBeTruthy();
  rerender(<TicketRouter teams={teams} tickets={[{ ...tickets[0], team: "a" }, { ...tickets[1], team: "gone" }]} onMove={vi.fn()} />);
  expect(column("Payments").getByText("Two things")).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("Went to Payments40% sureNot clear.");
  expect(column("Not sure").getByText("Invoice")).toBeTruthy();
});
