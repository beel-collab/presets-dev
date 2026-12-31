export type Level = "slow" | "down";

export interface Incident {
  id: string;
  title: string;
  /** The ids of the services it touched. */
  services: string[];
  /** Down counts against the uptime. Slow does not. */
  level: Level;
  /** When it began, as an ISO time in UTC. */
  start: string;
  /** When it ended. Leave it out while it goes on. */
  end?: string;
  /** The newest first. */
  updates: { at: string; text: string }[];
}

export interface Service {
  id: string;
  name: string;
  /** The first day it was watched, as year-month-day. Days before that have no color. */
  since?: string;
}

export interface ServiceDay {
  /** Minutes, and which incidents they came from. */
  down: number;
  slow: number;
  incidents: string[];
  watched: boolean;
}

const minute = 60_000;
export const dayLength = 1440 * minute;

/** The start of each day, the oldest first. The last one is the day of `now`. */
export function listDays(now: string, count: number) {
  const today = Math.floor(Date.parse(now) / dayLength) * dayLength;
  return Array.from({ length: count }, (_, index) => today - (count - 1 - index) * dayLength);
}

/** Splits the incidents over the days they touched. Two at the same time count once. */
export function readDays({ id, since }: Service, incidents: Incident[], days: number[], now: string): ServiceDay[] {
  const mine = incidents
    .filter(({ services }) => services.includes(id))
    .map((incident) => ({ ...incident, from: Date.parse(incident.start), to: Date.parse(incident.end ?? now) }));
  const from = since ? Date.parse(since) : -Infinity;

  return days.map((day) => {
    const touched = mine.filter((one) => one.from < day + dayLength && (one.to > day || one.from >= day));
    const minutes = (level: Level) => {
      let total = 0;
      let reached = day;
      for (const one of touched.filter((one) => one.level === level).sort((a, b) => a.from - b.from)) {
        const [start, end] = [Math.max(one.from, reached), Math.min(one.to, day + dayLength)];
        if (end > start) total += end - start;
        reached = Math.max(reached, end);
      }
      return Math.round(total / minute);
    };
    return { down: minutes("down"), slow: minutes("slow"), incidents: touched.map((one) => one.id), watched: day >= from };
  });
}

/** The share of time a service worked, from 0 to 1. The last day has only the minutes until now. */
export function readUptime(list: ServiceDay[], now: string) {
  const watched = list.filter((day) => day.watched);
  const minutes = Math.max((watched.length - 1) * 1440 + (Date.parse(now) % dayLength) / minute, 1);
  return watched.length ? Math.max(1 - watched.reduce((sum, { down }) => sum + down, 0) / minutes, 0) : null;
}

/** 1.0 only when it never stopped. 99.996% must not become 100%. */
export function writeUptime(share: number) {
  return share === 1 ? "100%" : `${(Math.floor(share * 10_000) / 100).toFixed(2)}%`;
}

/** "42 minutes", "3 hours", "3 h 20 min" or "2 days". */
export function writeLength(minutes: number) {
  const [hours, rest] = [Math.floor(minutes / 60), minutes % 60];
  if (minutes >= 1440) return `${Math.round(minutes / 1440)} ${Math.round(minutes / 1440) === 1 ? "day" : "days"}`;
  if (hours && rest) return `${hours} h ${rest} min`;
  if (hours) return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  return `${Math.max(minutes, 1)} ${minutes <= 1 ? "minute" : "minutes"}`;
}
