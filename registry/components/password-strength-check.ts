export interface PasswordCheck {
  /** 0 weak, 1 fair, 2 good, 3 strong. */
  level: 0 | 1 | 2 | 3;
  /** How long guessing takes, as a power of ten. 12 means about 10^12 tries. */
  tries: number;
  /** The one change that helps most, or a kind word when it is strong. */
  tip: string;
  /** What makes a password hard to guess, and which of it this one has. For a checklist. */
  checks: { text: string; done: boolean }[];
}

type Reason = "own" | "common" | "row" | "repeat" | "date" | "letters" | "other";

// The words that lists of stolen passwords start with. Add the name of your product and words your customers use.
const common =
  "password qwerty dragon monkey letmein football baseball iloveyou admin welcome login master hello sunshine princess shadow superman batman trustno ashley michael jordan jessica daniel charlie andrew thomas robert joshua matthew jennifer hunter summer winter spring autumn soccer hockey killer pepper cookie ginger flower love lovely secret freedom whatever starwars computer internet samsung google apple orange banana cheese coffee chocolate purple yellow silver golden diamond money family friend buster tigger maggie bailey buddy lucky angel jesus blink mustang harley ranger corvette thunder phoenix matrix access pass test guest user root default changeme temp demo abc hola amor passwort hallo schatz motdepasse bonjour soleil contrasena".split(" ");
const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "qwertzuiop", "azertyuiop", "1234567890", "abcdefghijklmnopqrstuvwxyz", "1q2w3e4r5t6y7u8i9o0p", "q1w2e3r4t5y6u7i8o9p0", "1qaz2wsx3edc4rfv5tgb6yhn7ujm", "zaq1xsw2cde3vfr4bgt5nhy6mju7", "qazwsxedcrfvtgbyhnujm"];
const swaps: Record<string, string> = { "0": "o", "1": "l", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a", $: "s", "!": "i", "|": "l" };

const tips: Record<Reason, string> = {
  own: "Leave out your own name and email.",
  common: "Common words are guessed first.",
  row: "Rows such as 1234 or qwerty are guessed first.",
  repeat: "Repeating the same part adds very little.",
  date: "Dates and years are easy to guess.",
  letters: "Add another word that does not belong.",
  other: "Add a few more characters.",
};

/**
 * Guesses how many tries a password takes. It looks for the cheapest way to build it from known parts, as
 * people who break passwords do. Every other character counts, but no kind of character is needed.
 */
export function checkPassword(password: string, avoid: string[] = []): PasswordCheck {
  // 64 characters are enough to tell, and keep it fast.
  const text = password.toLowerCase().slice(0, 64);
  const plain = [...text].map((character) => swaps[character] ?? character).join("");
  const own = avoid.flatMap((value) => value.toLowerCase().split(/[^\p{L}\p{N}]+/u)).filter((part) => part.length > 2);

  /** The known part from start to end, and how many tries it takes. */
  function look(start: number, end: number): [tries: number, reason: Reason] | null {
    const part = text.slice(start, end);
    const word = plain.slice(start, end);
    const length = end - start;
    if (length < 3) return null;
    const backwards = [...word].reverse().join("");
    if (own.some((name) => name === part || name === word || name === backwards)) return [0.5, "own"];
    const place = common.findIndex((each) => each === word || each === backwards);
    // The l in a swapped 1 can also be an i.
    if (place >= 0 || common.includes(word.replace(/l/g, "i"))) return [1 + Math.log10(Math.max(place, 0) + 1) / 2, "common"];
    if (rows.some((row) => row.includes(part) || [...row].reverse().join("").includes(part))) return [1.5, "row"];
    if (/^(19|20)\d\d$/.test(part)) return [2, "date"];
    if (length > 5 && /^\d{1,4}[./-]\d{1,2}[./-]\d{1,4}$/.test(part)) return [3.5, "date"];
    const [, block] = part.match(/^(.+?)\1+$/) ?? [];
    // Three of the same, or a longer part two times.
    if (block) return [Math.min(block.length, 4 + block.length / 4) + Math.log10(length / block.length), "repeat"];
    // Letters that can be said are likely a word. A word takes fewer tries than its letters.
    if (/^\p{L}+$/u.test(part) && /[aeiouyäöüéèáóíúаеиоуыэюя]/.test(part)) return [1.5 + length * 0.5, "letters"];
    return null;
  }

  // The cheapest way to reach each character.
  const best: { tries: number; from: number; reason: Reason }[] = [{ tries: 0, from: 0, reason: "other" }];
  for (let end = 1; end <= text.length; end += 1) {
    best[end] = { tries: best[end - 1].tries + 1, from: end - 1, reason: "other" };
    for (let start = 0; start < end - 2; start += 1) {
      const found = look(start, end);
      if (found && best[start].tries + found[0] < best[end].tries) best[end] = { tries: best[start].tries + found[0], from: start, reason: found[1] };
    }
  }

  const covered = new Map<Reason, number>();
  for (let end = text.length; end > 0; end = best[end].from) {
    const { reason, from } = best[end];
    covered.set(reason, (covered.get(reason) ?? 0) + end - from);
  }
  // Capital letters help a little, but not the one at the start that everyone uses.
  const capitals = /\p{Lu}/u.test(password.slice(1)) && /\p{Ll}/u.test(password) ? 0.5 : 0;
  const tries = best[text.length].tries + capitals;
  const level = tries < 6 ? 0 : tries < 9 ? 1 : tries < 12 ? 2 : 3;

  /** Less than a third of the password is this. More makes it easy to guess. The first few characters tell nothing yet. */
  const isMoreThan = (...reasons: Reason[]) => level === 3 || (text.length > 5 && reasons.reduce((sum, reason) => sum + (covered.get(reason) ?? 0), 0) * 3 < text.length);
  const checks = [
    { text: "12 characters or more", done: password.length >= 12 },
    ...(own.length ? [{ text: "More than your name or email", done: isMoreThan("own") }] : []),
    { text: "More than common words, dates or 1234", done: isMoreThan("common", "row", "repeat", "date") },
    { text: "Random words, or random characters", done: level > 1 },
  ];

  if (!password) return { level: 0, tries: 0, tip: "Three or four random words work well.", checks };
  if (level === 3) return { level, tries, tip: "Hard to guess. Use it only here.", checks };
  const known = [...covered].filter(([reason]) => reason !== "letters" && reason !== "other").sort((one, other) => other[1] - one[1])[0];
  const isShort = password.length < 8;
  const reason = password.length > 5 && known && known[1] * 3 >= text.length ? known[0] : (covered.get("letters") ?? 0) * 2 > text.length && !isShort ? "letters" : "other";
  return { level, tries, tip: reason === "other" && isShort ? "Too short. Use 12 characters or more." : tips[reason], checks };
}
