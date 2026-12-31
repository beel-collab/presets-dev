export type Channel = "email" | "chat" | "phone";

export interface TalkMessage {
  id: string;
  /** The name of the person who wrote or said it. */
  from: string;
  /** Someone from the team, not the customer. */
  isTeam?: boolean;
  channel: Channel;
  /** Local time, such as "2027-03-17T10:40". */
  at: string;
  text: string;
}

export interface Teammate {
  name: string;
  status: "online" | "away" | "offline";
}

/** Who looks at the page, with whom, and when. */
export interface Desk {
  /** The name of the person who is signed in, as it is in `team`. */
  me: string;
  /** Everybody who can answer, also the person who is signed in. */
  team: Teammate[];
  /** The local time it is now, such as "2027-03-17T10:40". Pass a new one about once a minute. */
  now: string;
}

/** What to call someone in a sentence. */
export const firstName = (name: string) => name.split(" ")[0];

// Both sides are read as local time, so the distance is the same in every time zone.
export const minutesSince = (at: string, now: string) => Math.max(Math.round((Date.parse(now) - Date.parse(at)) / 60_000), 0);

/** "12 min", "5 h 20 min", "3 days" */
export function writeWait(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  if (minutes >= 48 * 60) return `${Math.round(minutes / 1440)} days`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ""}`;
}

const clock = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" });
const daysAway = (at: string, now: string) => Math.round((Date.parse(at.slice(0, 10)) - Date.parse(now.slice(0, 10))) / 86_400_000);

export const writeClock = (at: string) => clock.format(new Date(at));

/** "9:12 AM", "Yesterday, 4:05 PM", "Mar 3" */
export function writeWhen(at: string, now: string) {
  const days = daysAway(at, now);
  if (days === 0) return writeClock(at);
  if (days === -1 || days === 1) return `${days < 0 ? "Yesterday" : "Tomorrow"}, ${writeClock(at)}`;
  return days > 1 && days < 7 ? `${weekday.format(new Date(at))}, ${writeClock(at)}` : day.format(new Date(at));
}

const pad = (value: number) => String(value).padStart(2, "0");
function localTime(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** When a question can come back. Times that are over do not show. */
export function snoozeChoices(now: string) {
  const at = (days: number, hour: number) => {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    date.setHours(hour, 0);
    return localTime(date);
  };
  const today = new Date(now);
  const inTwoHours = localTime(new Date(Date.parse(now) + 120 * 60_000));
  const toMonday = (8 - today.getDay()) % 7 || 7;
  return [
    { label: "In 2 hours", until: inTwoHours },
    { label: "This afternoon", until: at(0, 15) },
    { label: "Tomorrow", until: at(1, 9) },
    { label: "Next Monday", until: at(toMonday, 9) },
  ].filter(({ until }, index, all) => until > now && all.findIndex((one) => one.until === until) === index);
}
