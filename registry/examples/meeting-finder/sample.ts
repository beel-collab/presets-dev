import type { MeetingPerson } from "@/components/presets/meeting-finder";

// Sample content: a team in four cities looks for time to talk about a new design.
// In this week the clocks in New York have changed already, and in Europe they have not.
const at = (day: number, start: string, end: string) => ({ start: `2027-03-${day}T${start}:00Z`, end: `2027-03-${day}T${end}:00Z` });

export const people: MeetingPerson[] = [
  { id: "lena", name: "Lena Hoff", timeZone: "Europe/Berlin", you: true, busy: [at(15, "08:00", "09:30"), at(15, "13:00", "15:00"), at(16, "10:00", "11:00"), at(17, "08:00", "12:00"), at(17, "14:30", "16:00"), at(18, "09:00", "10:00"), at(19, "12:00", "16:00")] },
  { id: "owen", name: "Owen Adams", timeZone: "Europe/London", busy: [at(15, "09:00", "10:00"), at(15, "12:00", "13:30"), at(16, "13:00", "14:00"), at(16, "15:00", "16:30"), at(17, "15:00", "17:00"), at(18, "11:00", "12:30"), at(18, "15:00", "16:00"), at(19, "09:00", "11:00")] },
  { id: "sam", name: "Sam Ortiz", timeZone: "America/New_York", busy: [at(15, "14:00", "17:00"), at(16, "14:00", "15:00"), at(16, "18:00", "20:00"), at(17, "14:00", "15:00"), at(18, "14:00", "15:00"), at(18, "17:00", "19:00"), at(19, "13:00", "14:00")] },
  { id: "paige", name: "Paige Nash", timeZone: "Asia/Kolkata", mayCome: true, hours: { start: "09:30", end: "18:00" }, busy: [at(15, "05:00", "07:00"), at(16, "08:00", "09:00"), at(17, "09:30", "11:00"), at(18, "06:00", "08:30"), at(18, "13:00", "14:00")] },
  { id: "tomas", name: "Tomas Berg", timeZone: "Europe/Berlin", mayCome: true, hours: { start: "08:00", end: "16:00" }, busy: [at(15, "07:00", "08:00"), at(16, "12:00", "13:00"), at(17, "12:30", "13:00"), at(18, "13:00", "14:30"), at(19, "07:00", "15:00")] },
];
export const title = "Review the new dashboard";
export const from = "2027-03-15";
export const ask = "45 minutes with Owen and Sam, not Friday, after lunch";
