import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { endOf, type MentionValue } from "@/components/presets/mention-input-value";

/** Someone or something people can name. */
export interface MentionItem {
  id: string;
  /** The words that go into the text, without the sign. */
  name: string;
  /** One more line of help, such as a team or a title. People can also find it by these words. */
  description?: string;
}

export interface MentionList<Item extends MentionItem = MentionItem> {
  /** What is in the list, such as "People". Screen readers say it. */
  label: string;
  /** Everything people can choose. With `search`, only what shows before they type. */
  items?: readonly Item[];
  /** Asks your server while people type. Pass the signal on to fetch, so old requests stop. A plain Error that you throw shows its message. */
  search?: (text: string, signal: AbortSignal) => Promise<readonly Item[]> | readonly Item[];
  /** A small picture in front of the name, such as an avatar. */
  icon?: (item: Item) => ReactNode;
  /** Only opens at the start of the text. For commands. */
  onlyAtStart?: boolean;
}

/** One list for each sign, such as { "@": { label: "People", items: people } }. */
// Each list may hold its own kind of item.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type MentionLists = Record<string, MentionList<any>>;

export interface MentionSearch {
  sign: string;
  /** Where the sign is in the text. */
  start: number;
  /** What people typed after it. */
  query: string;
}

/** How far back from the caret a sign can be. */
const longest = 60;
/** How many options the list shows. People type to find the others. */
const most = 50;
/** How long people have to stop typing before the server is asked. */
const typingPause = 200;

// A sign inside a word, as in an email address, is not a mention. Japanese and Chinese have no spaces between words.
const wordEnd = /[\p{L}\p{N}_.\-/:]/u;
const noSpaces = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

const others: Record<string, string> = { ø: "o", ł: "l", đ: "d", ð: "d", ß: "ss", æ: "ae", œ: "oe", ı: "i" };
/** Without accents and capitals, so "zoe" finds "Zoë". */
export const plain = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[øłđðßæœı]/g, (letter) => others[letter])
    .trim();

/** Looks for a sign before the caret, and what was typed after it. */
export function findSearch({ text, mentions }: MentionValue, caret: number, lists: MentionLists): MentionSearch | undefined {
  for (let start = caret - 1; start >= Math.max(0, caret - longest); start--) {
    if (text[start] === "\n") return;
    // Japanese keyboards type a wide ＠.
    const sign = text[start].normalize("NFKC");
    if (!Object.hasOwn(lists, sign)) continue;
    const before = text[start - 1] ?? " ";
    if (wordEnd.test(before) && !noSpaces.test(before)) continue;
    if (lists[sign].onlyAtStart && text.slice(0, start).trim()) continue;
    const typed = text.slice(start + 1, caret);
    if (/^\s/.test(typed) || mentions.some((mention) => endOf(mention) > start && mention.start < caret)) return;
    return { sign, start, query: typed.trim().replace(/\s+/g, " ") };
  }
}

/** Every word people typed has to start a word of the name or the description. Names come first. */
function match(items: readonly MentionItem[], query: string) {
  const wanted = plain(query);
  if (!wanted) return items.slice(0, most);
  const typed = wanted.split(" ");
  const score = ({ name, description = "" }: MentionItem) => {
    const called = plain(name);
    if (called.startsWith(wanted)) return 0;
    const words = called.split(/[\s\-_.]+/);
    if (typed.every((part) => words.some((word) => word.startsWith(part)))) return 1;
    words.push(...plain(description).split(/[\s\-_.@]+/));
    return typed.every((part) => words.some((word) => word.startsWith(part))) ? 2 : 3;
  };
  return items
    .map((item) => ({ item, place: score(item) }))
    .filter(({ place }) => place < 3)
    .sort((a, b) => a.place - b.place)
    .slice(0, most)
    .map(({ item }) => item);
}

interface Answer extends MentionSearch {
  items: readonly MentionItem[];
  problem?: string;
}

const none: readonly MentionItem[] = [];

/** What the open list shows. */
export function useMentionOptions(list: MentionList | undefined, search: MentionSearch | undefined) {
  const [answer, setAnswer] = useState<Answer>();
  const [tries, setTries] = useState(0);
  const { sign = "", start = -1, query = "" } = search ?? {};
  const ask = useRef(list?.search);
  useLayoutEffect(() => {
    ask.current = list?.search;
  });

  const last = answer?.sign === sign && answer.start === start ? answer : undefined;
  // Nobody was found with fewer letters, so people are just writing on.
  const isOver = Boolean(last && !last.problem && !last.items.length && last.query && query !== last.query && query.startsWith(last.query));
  const asks = Boolean(list?.search) && !(query === "" && list?.items) && !isOver;

  useEffect(() => {
    if (!asks) return;
    const request = new AbortController();
    const timer = setTimeout(
      async () => {
        let next: Answer;
        try {
          next = { sign, start, query, items: await ask.current!(query, request.signal) };
        } catch (error) {
          // Errors from fetch and from broken code have other names, and their messages are not for people.
          const words = error instanceof Error && error.name === "Error" && error.message;
          next = { sign, start, query, items: none, problem: words || "The list did not load." };
        }
        // People typed on, so this answer is too old.
        if (!request.signal.aborted) setAnswer(next);
      },
      query ? typingPause : 0,
    );
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [asks, sign, start, query, tries]);

  function retry() {
    setAnswer(undefined);
    setTries((count) => count + 1);
  }

  if (!list || !search || isOver) return { options: none, waiting: false, retry };
  if (!asks) return { options: match(list.items ?? none, query), waiting: false, retry };
  if (last?.query === query) return { options: last.items, waiting: false, problem: last.problem, retry };
  // Until the answer is here, what we have and still fits.
  const options = match([...new Map([...(last?.items ?? none), ...(list.items ?? none)].map((item) => [item.id, item])).values()], query);
  return { options, waiting: options.length === 0, retry };
}
