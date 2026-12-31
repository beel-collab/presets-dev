import type { BookingChoice, BookingOrder, BookingTime } from "@/components/presets/booking-times";
import type { SavedCard } from "@/components/presets/card-fields";

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

// Sample content: classes in a small workshop. Prices are for one person, in cents, with tax.
export const classes: BookingChoice[] = [
  { id: "bowl", name: "Two bowls", detail: "First time at the wheel, 2½ hours", price: 6800, src: "/photos/bowl-1200x1500.webp" },
  { id: "cups", name: "A pair of cups", detail: "By hand, no wheel, 2 hours", price: 5400, src: "/photos/cupSand-1200x1500.webp" },
  { id: "vase", name: "One large vase", detail: "For people who can center clay, 3 hours", price: 8200, src: "/photos/pots-1200x1500.webp" },
];

// Your server knows these. The places that are left change with every booking.
const plan: [choice: string, day: string, from: string, to: string, left: number, who: string][] = [
  ["bowl", "2027-01-07", "18:00", "20:30", 1, "with Olive Marsh"],
  ["bowl", "2027-01-09", "10:00", "12:30", 5, "with Olive Marsh"],
  ["bowl", "2027-01-09", "14:00", "16:30", 2, "with Owen Adams"],
  ["bowl", "2027-01-09", "18:00", "20:30", 0, "with Owen Adams"],
  ["bowl", "2027-01-12", "18:00", "20:30", 8, "with Olive Marsh"],
  ["bowl", "2027-01-14", "18:00", "20:30", 0, "with Olive Marsh"],
  ["bowl", "2027-01-16", "10:00", "12:30", 7, "with Owen Adams"],
  ["bowl", "2027-01-16", "14:00", "16:30", 8, "with Olive Marsh"],
  ["bowl", "2027-01-19", "18:00", "20:30", 8, "with Owen Adams"],
  ["bowl", "2027-01-21", "18:00", "20:30", 6, "with Olive Marsh"],
  ["bowl", "2027-01-23", "10:00", "12:30", 8, "with Olive Marsh"],
  ["bowl", "2027-01-26", "18:00", "20:30", 8, "with Owen Adams"],
  ["cups", "2027-01-08", "17:00", "19:00", 4, "with Paige Nash"],
  ["cups", "2027-01-10", "11:00", "13:00", 10, "with Paige Nash"],
  ["cups", "2027-01-15", "17:00", "19:00", 9, "with Paige Nash"],
  ["vase", "2027-01-13", "17:30", "20:30", 2, "with Owen Adams"],
  ["vase", "2027-01-20", "17:30", "20:30", 3, "with Owen Adams"],
];
export const times: BookingTime[] = plan.map(([choice, day, from, to, left, detail]) => ({ id: `${choice}-${day}-${from}`, choice, start: `${day}T${from}`, end: `${day}T${to}`, left, detail }));

// Stands in for your server. The bowls on January 12 are always gone a moment before you.
export async function book({ time }: BookingOrder) {
  await wait(900);
  return time === "bowl-2027-01-12-18:00" ? { left: 0 } : { number: "B-2048", sent: true };
}

// Stands in for your payment provider.
export async function saveCard(fields: HTMLElement): Promise<SavedCard> {
  const number = fields.querySelector<HTMLInputElement>("[autocomplete=cc-number]")?.value ?? "";
  await wait(900);
  if (number.endsWith("0002")) throw new Error("declined");
  return { id: "sample-card", last4: number.slice(-4), expires: "2030-08" };
}

// Sample content: appointments at a bike shop, for one person, paid later.
export const talks: BookingChoice[] = [
  { id: "check", name: "Bike check", detail: "We look at everything and tell you the price, 30 minutes", price: 0 },
  { id: "service", name: "Full service", detail: "Brakes, gears, wheels and a wash, ready the same evening", price: 8900 },
];
export const slots: BookingTime[] = ["2027-01-07", "2027-01-08", "2027-01-11"].flatMap((day, index) =>
  ["check", "service"].flatMap((choice) => ["08:00", "08:30", "09:00", "11:30", "16:00", "17:30"].map((from, place) => ({ id: `${choice}-${day}-${from}`, choice, start: `${day}T${from}`, left: (place + index) % 4 === 1 ? 0 : 1 }))),
);

// Sample content: a small restaurant. The bill comes after the meal, so the price here is 0.
export const seats: BookingChoice[] = [
  { id: "room", name: "Dining room", detail: "By the windows, two hours", price: 0 },
  { id: "counter", name: "Kitchen counter", detail: "You see everything, and it is loud", price: 0 },
];
export const evenings: BookingTime[] = ["2027-01-07", "2027-01-08", "2027-01-09", "2027-01-10"].flatMap((day, index) =>
  seats.flatMap(({ id }, place) => ["17:30", "18:00", "19:30", "20:00"].map((from, slot) => ({ id: `${id}-${day}-${from}`, choice: id, start: `${day}T${from}`, left: [6, 2, 0, 4, 3, 1, 8][(index * 3 + slot + place * 2) % 7] }))),
);
