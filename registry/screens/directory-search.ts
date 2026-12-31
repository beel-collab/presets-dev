import type { Colleague, Place } from "@/components/presets/directory-people";

const special: Record<string, string> = { ø: "o", æ: "ae", œ: "oe", ß: "ss", ł: "l", đ: "d", ð: "d", þ: "th", ı: "i" };

/** Small letters without accents, so “soren” finds “Søren”. */
export function fold(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[øæœßłđðþı]/g, (letter) => special[letter]);
}

export const toWords = (text: string) => fold(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

export interface Match {
  person: Colleague;
  /** Why they are here, when their name and job do not show it. */
  why?: string;
  /** The whole search is something they know, so their name has nothing to do with it. */
  isSkill?: boolean;
}

interface Entry {
  person: Colleague;
  name: string[];
  title: string[];
  team: string[];
  place: string[];
  knows: { text: string; words: string[] }[];
  email: string;
  digits: string;
}

export function toEntries(people: Colleague[], places: Map<string, Place>): Entry[] {
  return people.map((person) => {
    const place = places.get(person.place);
    return {
      person,
      name: toWords(person.name),
      title: toWords(person.title),
      team: toWords(person.team),
      place: toWords(place ? `${place.name} ${place.country}` : ""),
      knows: person.knows.map((text) => ({ text, words: toWords(text) })),
      email: fold(person.email),
      digits: person.phone?.replace(/\D/g, "") ?? "",
    };
  });
}

/** Everybody who fits all the words. The best matches come first. */
export function findPeople(entries: Entry[], search: string): { matches: Match[]; isGuess: boolean } {
  const digits = search.replace(/\D/g, "");
  if (digits.length >= 4 && /^[\d\s()+./-]+$/.test(search)) {
    // The number of a missed call. People leave out the country, or write a 0 for it.
    const end = digits.replace(/^0+/, "");
    return { matches: entries.filter((entry) => entry.digits.includes(end)).map(({ person }) => ({ person, why: person.phone })), isGuess: false };
  }

  const words = search.includes("@") ? [fold(search.trim())] : toWords(search);
  const found: (Match & { score: number })[] = [];
  for (const entry of entries) {
    const { person } = entry;
    // “First aid” is one thing. It should not put Aida first.
    const whole = words.length > 1 && entry.knows.find((one) => words.every((word) => one.words.some((part) => part.startsWith(word))));
    if (whole) {
      found.push({ person, why: `Knows ${whole.text}`, isSkill: true, score: words.length * 5 });
      continue;
    }
    let score = 0;
    let why: string | undefined;
    const fits = words.every((word) => {
      const starts = (one: string) => one.startsWith(word);
      const skill = entry.knows.find((one) => one.words.some(starts));
      if (entry.name.some(starts)) score += entry.name[0].startsWith(word) ? 12 : 10;
      else if (entry.title.some(starts)) score += 6;
      else if (skill) {
        score += 5;
        why = `Knows ${skill.text}`;
      } else if (entry.team.some(starts)) {
        score += 4;
        why ??= `In ${person.team}`;
      } else if (entry.place.some(starts)) score += 3;
      else if (entry.email.startsWith(word)) why ??= person.email;
      else return false;
      return true;
    });
    if (fits) found.push({ person, why, score });
  }
  if (found.length || !words.length) return { matches: found.sort((a, b) => b.score - a.score || a.person.name.localeCompare(b.person.name)), isGuess: false };

  // Nobody fits. Names are easy to write wrong, so look for ones that are close.
  const close = entries.filter((entry) => words.every((word) => entry.name.some((name) => isClose(word, name))));
  return { matches: close.map(({ person }) => ({ person })), isGuess: true };
}

/** One wrong, missing, extra or swapped letter. Two in long names. */
function isClose(word: string, name: string) {
  if (word.length < 3) return name.startsWith(word);
  const allowed = word.length >= 7 ? 2 : 1;
  if (Math.abs(word.length - name.length) > allowed) return false;
  let older: number[] = [];
  let old = Array.from({ length: name.length + 1 }, (_, at) => at);
  for (let i = 1; i <= word.length; i++) {
    const row = [i];
    for (let j = 1; j <= name.length; j++) {
      const isSame = word[i - 1] === name[j - 1];
      row[j] = Math.min(old[j] + 1, row[j - 1] + 1, old[j - 1] + (isSame ? 0 : 1));
      if (i > 1 && j > 1 && word[i - 1] === name[j - 2] && word[i - 2] === name[j - 1]) row[j] = Math.min(row[j], older[j - 2] + 1);
    }
    older = old;
    old = row;
  }
  return old[name.length] <= allowed;
}

/** Cuts a text into parts, to mark what was searched for. */
export function markWords(text: string, search: string) {
  const words = toWords(search);
  return text.split(/([^\p{L}\p{N}]+)/u).flatMap((part) => {
    const folded = fold(part);
    const word = words.filter((one) => folded.startsWith(one)).sort((a, b) => b.length - a.length)[0];
    if (!word) return part ? [{ text: part, isHit: false }] : [];
    let end = 0;
    // Some letters become two, such as æ, so the length is counted on the real text.
    while (fold(part.slice(0, end)).length < word.length) end++;
    return [{ text: part.slice(0, end), isHit: true }, { text: part.slice(end), isHit: false }].filter((one) => one.text);
  });
}
