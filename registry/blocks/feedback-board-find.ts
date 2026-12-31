export type Status = "open" | "planned" | "started" | "done" | "declined";

export interface Idea {
  id: string;
  title: string;
  text?: string;
  author: string;
  /** Such as 2026-12-03. */
  date: string;
  /** All votes, with the one of this person. */
  votes: number;
  /** This person voted for it. */
  voted?: boolean;
  status: Status;
  /** Since when it is planned, started and done. */
  since?: { planned?: string; started?: string; done?: string };
  /** What your team says about it. */
  answer?: { by: string; date: string; text: string };
  /** Other words people use for the same thing. They help to find it before somebody posts it again. */
  also?: string;
}

export interface View {
  status?: Status;
  /** Only ideas this person voted for. */
  mine?: boolean;
  sort: "top" | "new";
  /** What people type. It searches everything. */
  words: string;
}

/** Votes no longer change anything here. */
export const isDecided = ({ status }: Idea) => status === "done" || status === "declined";

const small = new Set("a an and are as at be but by can could do for from get have how i if in is it just like make more my need of on or our please should so some that the there they this to us want we what when where which will with would you your".split(" "));

/** The word without its ending, so games finds game and opening finds open. */
const stem = (word: string) => word.replace(/(?<=.{3})(ing|ies|es|s|ed)$/, "");
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const wordsIn = (text: string) => plain(text).match(/[\p{L}\p{N}]+/gu) ?? [];
const stems = (text: string) => wordsIn(text).filter((word) => !small.has(word)).map(stem);
const isSame = (one: string, other: string) => one === other || (Math.min(one.length, other.length) >= 3 && (one.startsWith(other) || other.startsWith(one)));

/** The typed words that count. Empty when there is too little to search for. */
export const searchFor = (typed: string) => [...new Set(typed.trim().length < 3 ? [] : stems(typed))];
export const isFound = (word: string, search: string[]) => stems(word).some((one) => search.some((other) => isSame(one, other)));

function score({ title, also = "", text = "" }: Idea, search: string[]) {
  const names = stems(`${title} ${also}`);
  const rest = stems(text);
  const inName = search.filter((word) => names.some((one) => isSame(one, word))).length;
  const inText = search.filter((word) => rest.some((one) => isSame(one, word))).length;
  // One shared word is enough for a short search. A whole sentence shares one with almost everything.
  const enough = search.length > 2 ? 2 : 1;
  return inName >= enough || inName + inText > enough ? inName * 3 + inText : 0;
}

/** The ids to show, in order. It runs when people change the view, not when they vote, so nothing jumps away under the finger. */
export function arrange(ideas: Idea[], { status, mine, sort, words }: View) {
  const search = searchFor(words);
  const found = search.length
    ? ideas
        .map((idea) => ({ idea, points: score(idea, search) }))
        .filter(({ points }) => points > 0)
        .sort((a, b) => b.points - a.points || b.idea.votes - a.idea.votes)
        .map(({ idea }) => idea)
    : ideas
        .filter((idea) => (!status || idea.status === status) && (!mine || idea.voted))
        // What is decided comes last, because people cannot change it.
        .sort((a, b) => (sort === "new" ? b.date.localeCompare(a.date) : Number(isDecided(a)) - Number(isDecided(b)) || b.votes - a.votes));
  return found.map(({ id }) => id);
}
