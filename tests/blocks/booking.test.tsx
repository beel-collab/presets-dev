import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { Booking } from "@/components/presets/booking";
import { type BookingAnswer, type BookingOrder, type BookingTime, findOpening, timeWriter } from "@/components/presets/booking-times";
import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

const choices = [
  { id: "bowl", name: "Two bowls", price: 6800 },
  { id: "talk", name: "A first talk", price: 0 },
];
const times: BookingTime[] = [
  { id: "b2", choice: "bowl", start: "2027-01-09T14:00", left: 2 },
  { id: "b1", choice: "bowl", start: "2027-01-09T10:00", end: "2027-01-09T12:30", left: 5 },
  { id: "b0", choice: "bowl", start: "2027-01-07T18:00", left: 1 },
  { id: "t1", choice: "talk", start: "2027-01-08T09:00", left: 1 },
];
const yes = () => vi.fn(async (_: BookingOrder): Promise<BookingAnswer> => ({ number: "B-1" }));
const radio = (name: RegExp) => screen.getByRole("radio", { name });
const book = (name = /^Book/) => userEvent.click(screen.getByRole("button", { name }));
async function fillIn() {
  await userEvent.type(screen.getByLabelText("Name"), "Paige Nash");
  await userEvent.type(screen.getByLabelText("Email"), "paige@example.com");
}
async function fillCard() {
  for (const [name, text] of [["Card number", "4242424242424242"], ["Expires", "0835"], ["Security code", "123"]]) await userEvent.type(screen.getByLabelText(name), text);
}

describe("findOpening", () => {
  test("puts days and times in order and starts at the first day with room", () => {
    const found = findOpening(times, { choice: "bowl", people: 1 });
    expect(found.days).toEqual([{ date: "2027-01-07", fits: true }, { date: "2027-01-09", fits: true }]);
    expect(found.time?.id).toBe("b0");
  });

  test("a day or time without room for everybody falls away", () => {
    const found = findOpening(times, { choice: "bowl", people: 3, day: "2027-01-07", time: "b0" });
    expect(found.day).toBe("2027-01-09");
    expect(found.open.map(({ id }) => id)).toEqual(["b1", "b2"]);
    expect(found.time?.id).toBe("b1");
    expect(findOpening(times, { choice: "bowl", people: 2, day: "2027-01-09" }).time).toBeUndefined();
    expect(findOpening(times, { choice: "bowl", people: 9 }).day).toBeUndefined();
  });
});

test("times are written as they are at the place", () => {
  const write = timeWriter("en-US");
  expect(write.time("2027-01-09T14:00")).toMatch(/^2:00\sPM$/);
  expect(write.day("2027-01-09")).toBe("Saturday, January 9");
});

test("books once, with what people saw, and says when to come", async () => {
  const onBook = yes();
  render(<Booking choices={choices} times={times} onBook={onBook} onSaveCard={async () => ({ id: "card-1", last4: "4242", expires: "2035-08" })} after="Bring an apron." />);
  await userEvent.click(screen.getByRole("button", { name: "Increase" }));
  await fillIn();
  await fillCard();
  await userEvent.click(radio(/^10:00/));
  await book();
  expect(await screen.findByRole("heading", { name: "See you on Saturday, Paige" })).toBe(document.activeElement);
  expect(onBook).toHaveBeenCalledExactlyOnceWith({ choice: "bowl", time: "b1", people: 2, name: "Paige Nash", email: "paige@example.com", answers: {}, total: 13600, card: "card-1" });
  expect(screen.getByText("Bring an apron.")).toBeTruthy();
  expect(screen.getByText("Paid")).toBeTruthy();
});

test("without a time nothing is sent, and the focus goes to the days", async () => {
  const onBook = yes();
  render(<Booking choices={choices} times={times} onBook={onBook} />);
  await userEvent.click(radio(/January 9/));
  await fillIn();
  await book();
  expect(await screen.findByText("Pick a time first.")).toBeTruthy();
  expect(document.activeElement?.getAttribute("role")).toBe("radio");
  expect(onBook).not.toHaveBeenCalled();
});

test("when somebody was faster, the time closes and everything typed stays", async () => {
  const onBook = vi.fn(async (): Promise<BookingAnswer> => ({ left: 0 }));
  render(<Booking choices={choices} times={times} onBook={onBook} />);
  await fillIn();
  await book();
  expect(await screen.findByText(/this time is full now/)).toBeTruthy();
  expect(radio(/January 7, full/).hasAttribute("data-disabled")).toBe(true);
  expect(screen.getByLabelText<HTMLInputElement>("Name").value).toBe("Paige Nash");
});

test("a declined card books nothing and brings people back to its number", async () => {
  const onBook = yes();
  render(<Booking choices={choices} times={times} onBook={onBook} onSaveCard={async () => { throw new Error("no"); }} />);
  await fillIn();
  await fillCard();
  await book();
  expect(await screen.findByText(/The bank declined this card/)).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByLabelText("Card number"));
  expect(onBook).not.toHaveBeenCalled();
});

test("something free needs no card, and never says it was paid", async () => {
  const onBook = yes();
  const onSaveCard = vi.fn();
  render(
    <Booking choices={choices} times={times} onBook={onBook} onSaveCard={onSaveCard} defaultChoice="talk" most={1}>
      <Field name="topic"><FieldLabel>Topic</FieldLabel><Input /></Field>
    </Booking>,
  );
  expect(screen.queryByLabelText("Card number")).toBeNull();
  expect(screen.queryByText("How many people?")).toBeNull();
  await fillIn();
  await userEvent.type(screen.getByLabelText("Topic"), "Glaze");
  await book();
  expect(await screen.findByText("You are in")).toBeTruthy();
  expect(onBook).toHaveBeenCalledWith(expect.objectContaining({ time: "t1", total: 0, card: undefined, answers: { topic: "Glaze" } }));
  expect(onSaveCard).not.toHaveBeenCalled();
  expect(screen.queryByText("Paid")).toBeNull();
});

test("says so when there is nothing to book, or no room for that many", async () => {
  const { rerender } = render(<Booking choices={[]} times={[]} onBook={yes()} />);
  expect(screen.getByText("Nothing to book right now")).toBeTruthy();
  rerender(<Booking choices={choices} times={[times[2]]} onBook={yes()} />);
  await userEvent.click(screen.getByRole("button", { name: "Increase" }));
  expect(screen.getByText(/No day has room for 2 together/)).toBeTruthy();
});

test("a link can open one time, with its choice, also when the times come later", async () => {
  const onBook = yes();
  const props = { choices, onBook, defaultTime: "t1", defaultPeople: 1 };
  const { rerender } = render(<Booking {...props} />);
  rerender(<Booking {...props} times={times} />);
  expect(radio(/^A first talk/).getAttribute("aria-checked")).toBe("true");
  expect(radio(/^9:00/).getAttribute("aria-checked")).toBe("true");
  await userEvent.click(radio(/^Two bowls/));
  expect(radio(/January 7/).getAttribute("aria-checked")).toBe("true");
});

test("a time from a link that is full now leaves the choice and picks a free day", () => {
  render(<Booking choices={choices} times={times} onBook={yes()} defaultTime="b0" defaultPeople={2} />);
  expect(radio(/January 7, full/).hasAttribute("data-disabled")).toBe(true);
  expect(radio(/January 9/).getAttribute("aria-checked")).toBe("true");
});

test("starts with two people, and has its own words for a price of 0", async () => {
  const onBook = yes();
  render(<Booking choices={[choices[1]]} times={[{ ...times[3], left: 4 }]} onBook={onBook} defaultPeople={2} free="Pay after dinner" />);
  expect(screen.getAllByText("Pay after dinner")).toHaveLength(2);
  expect(screen.queryByText("Free")).toBeNull();
  await fillIn();
  await book();
  await screen.findByText("You are in");
  expect(onBook).toHaveBeenCalledWith(expect.objectContaining({ people: 2 }));
});

test.each([[true, "Your booking has the number B-1. We sent it to paige@example.com."], [undefined, "Your booking has the number B-1, for Paige Nash."]])("speaks of an email only when one was sent: %s", async (sent, text) => {
  render(<Booking choices={choices} times={times} onBook={async () => ({ number: "B-1", sent })} />);
  await fillIn();
  await book();
  expect((await screen.findByText("B-1")).closest("p")?.textContent).toBe(text);
});
