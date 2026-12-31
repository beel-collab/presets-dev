import { Calendar } from "@/components/presets/calendar";

export default function CalendarLocale() {
  return <Calendar locale="de-DE" name="birthday" defaultValue="1994-02-28" min="1920-01-01" max="2010-12-31" aria-label="Geburtstag" />;
}
