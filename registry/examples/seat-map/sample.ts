import type { SeatEvent } from "@/components/presets/seat-map";

// Sample content: a conference for developers. Prices are in cents, with all fees.
export const show: SeatEvent = {
  title: "Agents at work: the opening talk",
  start: "2027-01-15T09:30",
  place: "Presets Conf, main hall",
  front: "Stage",
  curve: 0.011,
  areas: [
    { id: "front", name: "Front", price: 7200, tone: "purple" },
    { id: "middle", name: "Middle", price: 5400, tone: "blue" },
    { id: "back", name: "Back", price: 3600, tone: "teal" },
  ],
  rows: [
    { name: "A", area: "front", seats: "xoo_ooxxxxoo_oox" },
    { name: "B", area: "front", seats: "xxo_xxxxxxxo_ooo" },
    { name: "C", area: "front", seats: "ooxx_xxxxxxxx_xoox" },
    { name: "D", area: "front", seats: "ooox_xxxxxxoo_xxxx" },
    { name: "E", area: "middle", seats: "oxxx_xxxxxxxx_xxoo" },
    { name: "F", area: "middle", seats: "ooxx_xxooooxx_oooo" },
    { name: "G", area: "middle", seats: "oooxx_xxxxxooo_xxooo" },
    { name: "H", area: "middle", seats: "oooox_ooooxxxx_ooxxo" },
    { name: "J", area: "back", seats: "ooooo_oxxooooo_oooxx" },
    { name: "K", area: "back", seats: "ooxxo_oooooooo_ooooo" },
    { name: "L", area: "back", seats: "ooooo_ooooxxoo_ooooo" },
    { name: "M", area: "back", seats: "wwooo_oooooooo_oooww" },
  ],
};

// The same block for a train: straight rows, seats with letters.
export const train: SeatEvent = {
  title: "Lisbon to Porto",
  start: "2027-01-15T08:09",
  place: "Train 121, car 3",
  front: "Front of the train",
  letters: ["A", "B", "C", "D"],
  areas: [
    { id: "quiet", name: "Quiet", price: 4150, tone: "teal" },
    { id: "standard", name: "Standard", price: 3400, tone: "blue" },
  ],
  rows: [
    { name: "1", area: "quiet", seats: "ww_xo" },
    { name: "2", area: "quiet", seats: "xx_xo" },
    { name: "3", area: "quiet", seats: "ox_xx" },
    { name: "4", area: "quiet", seats: "xo_oo" },
    { name: "5", area: "standard", seats: "xx_xx" },
    { name: "6", area: "standard", seats: "xx_ox" },
    { name: "7", area: "standard", seats: "ox_xx" },
    { name: "8", area: "standard", seats: "oo_xo" },
    { name: "9", area: "standard", seats: "oo_oo" },
    { name: "10", area: "standard", seats: "xo_ox" },
    { name: "11", area: "standard", seats: "oo_xx" },
    { name: "12", area: "standard", seats: "ox_oo" },
  ],
};
