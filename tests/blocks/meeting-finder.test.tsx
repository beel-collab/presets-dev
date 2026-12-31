import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { MeetingFinder, type MeetingFinderProps, readWish } from "@/components/presets/meeting-finder";

const people = [
  { id: "mia", name: "Mia Clark", timeZone: "Europe/Berlin", you: true, busy: [] },
  { id: "leo", name: "Leo Ward", timeZone: "Europe/Berlin", mayCome: true, busy: [] },
];
const finder = (props: Partial<MeetingFinderProps> = {}) => <MeetingFinder title="Plan the window" people={people} from="2027-05-03" days={1} onBook={async () => {}} {...props} />;
const press = async (name: string) => userEvent.click(await screen.findByRole("button", { name }));

test("books exact moments with who must come and who may", async () => {
  const onBook = vi.fn(async () => {});
  render(finder({ onBook }));
  await press("Book this time");
  expect(onBook).toHaveBeenCalledWith({ start: "2027-05-03T07:00:00.000Z", end: "2027-05-03T07:45:00.000Z", required: ["mia"], optional: ["leo"] });
  expect(await screen.findByText(/^Booked\./)).toBeTruthy();
});

test("without onCancel there is no way back, and the focus stays in the block", async () => {
  render(finder());
  await press("Book this time");
  const result = await screen.findByText(/^Booked\./);
  expect(screen.queryByRole("button", { name: "Take it back" })).toBeNull();
  expect(document.activeElement?.contains(result)).toBe(true);
  expect(document.activeElement).not.toBe(document.body);
});

test("says when booking or taking it back did not work", async () => {
  const onBook = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
  render(finder({ onBook, onCancel: () => Promise.reject(new Error("no")) }));
  await press("Book this time");
  expect(await screen.findByText(/^Nothing is booked\./)).toBeTruthy();
  await press("Book this time");
  await press("Take it back");
  expect(await screen.findByText("It is still booked. Taking it back did not work. Try again.")).toBeTruthy();
});

test("without people it shows gray shapes", () => {
  render(finder({ people: undefined }));
  expect(screen.getByText("Looking at the calendars")).toBeTruthy();
});

const team = [...people, { id: "sam", name: "Sam Ortiz", timeZone: "Europe/Berlin", busy: [] }, { id: "owen", name: "Owen Adams", timeZone: "Europe/Berlin", busy: [] }];

test.each([
  ["45 minutes with Owen and Sam, not Friday, after lunch", { minutes: 45, required: ["owen", "sam"], notDays: [5], after: "13:00" }],
  ["An hour and a half with everyone on Tuesday or Thursday", { minutes: 90, required: ["leo", "sam", "owen"], days: [2, 4] }],
  ["half an hour, without Leo and Sam, before Wednesday", { minutes: 30, optional: ["leo", "sam"], notDays: [3, 4, 5, 6, 0] }],
  ["2 hours with Owen, Sam if possible, between 9 and 11:30", { minutes: 120, required: ["owen"], optional: ["sam"], after: "09:00", before: "11:30" }],
  ["Monday to Wednesday, not before 10, until 4 pm", { days: [1, 2, 3], after: "10:00", before: "16:00" }],
  ["not in the morning", { after: "12:00" }],
  ["from 2 to 5", { after: "14:00", before: "17:00" }],
  ["something nice, please", {}],
])("reads “%s”", (text, wish) => {
  expect(readWish(text, team)).toEqual(wish);
});

test("writing what you need changes the times, and each part can be taken away", async () => {
  const onBook = vi.fn(async () => {});
  render(finder({ people: team, days: 5, onBook, onAsk: (text) => readWish(text, team) }));
  const field = screen.getByLabelText("What do you need?");
  await userEvent.type(field, "an hour with Owen, not Monday, after 2{Enter}");
  await screen.findByText(/^Understood: 1 hour. With Owen. Not on Monday. After 2 PM. 3 good times.$/);
  await userEvent.click(screen.getByRole("button", { name: /Forget:\s*Not on Monday/ }));
  expect(document.activeElement).toBe(field);
  await press("Book this time");
  expect(onBook).toHaveBeenCalledWith({ start: "2027-05-03T12:00:00.000Z", end: "2027-05-03T13:00:00.000Z", required: ["mia", "owen"], optional: ["leo", "sam"] });
});

test("says when nothing was clear or nothing fits", async () => {
  render(finder({ people: team, onAsk: (text) => readWish(text, team) }));
  const field = screen.getByLabelText("What do you need?");
  await userEvent.type(field, "hello{Enter}");
  expect(await screen.findByText(/^That was not clear/)).toBeTruthy();
  await userEvent.clear(field);
  await userEvent.type(field, "not Monday{Enter}");
  expect(await screen.findByText("No time works for everyone who must come")).toBeTruthy();
  await press("Any day");
  expect(screen.queryByText("No time works for everyone who must come")).toBeNull();
});
