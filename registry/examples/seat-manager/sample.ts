import type { SeatPerson } from "@/components/presets/seat-manager-row";
import type { SeatBill } from "@/components/presets/seat-manager-sums";

// Sample content: the Team plan of a platform for software teams. Prices are in cents, without tax.
// People are in the order in which they got their seat.
export const people: SeatPerson[] = [
  { id: "1", name: "Lena Hoff", email: "lena@presets.example", hasSeat: true, owner: true, you: true },
  { id: "2", name: "Owen Adams", email: "owen@presets.example", hasSeat: true },
  { id: "3", name: "Paige Nash", email: "paige@presets.example", hasSeat: true },
  { id: "4", name: "Sam Ortiz", email: "sam@presets.example", hasSeat: true },
  { id: "5", name: "Mira Solberg", email: "mira@presets.example", hasSeat: true },
  { id: "6", name: "Noah Lindqvist", email: "noah@presets.example", hasSeat: true },
  { id: "7", email: "ines@presets.example", invited: "2026-12-19", hasSeat: true },
  { id: "8", name: "Tomas Berg", email: "tomas@lumenlabs.example", hasSeat: false },
  { id: "9", email: "holly@lumenlabs.example", invited: "2026-12-04", hasSeat: false },
];
export const bill: SeatBill = {
  price: 1200,
  period: "month",
  start: "2026-12-21",
  end: "2027-01-21",
  other: [{ label: "Extra build minutes", price: 2000 }],
  taxRate: 1900,
};
