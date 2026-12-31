import { addDays, getWeekday } from "@/components/presets/calendar-dates";

/** How many people read the docs on a day. Most come in the middle of the week, few on weekends. */
const visits = (date: string) => {
  const day = Date.parse(date) / 86_400_000;
  return Math.round([88, 312, 346, 358, 334, 262, 74][getWeekday(date)] + 24 * Math.sin(day / 9) + 14 * Math.sin(day * 2.3));
};

export function getVisits(start: string, end: string) {
  const days: number[] = [];
  for (let date = start; date <= end; date = addDays(date, 1)) days.push(visits(date));
  return days;
}
