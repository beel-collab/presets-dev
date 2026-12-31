export interface DocsHeading {
  /** The id of the heading on the page. */
  id: string;
  title: string;
}

/** A page, or a group with items inside. */
export interface DocsItem {
  title: string;
  /** The address of a page. Groups have none. */
  href?: string;
  /** What is in the group. Groups can be inside of groups. */
  items?: DocsItem[];
  /** One line about the page. It shows under “Next”. */
  note?: string;
  /** Other words people look for, such as the code of an error. */
  words?: string[];
}

export interface FoundItem extends DocsItem {
  items?: FoundItem[];
  /** One of the other words, when the title alone does not explain why it is here. */
  because?: string;
}

/** All pages in reading order, each with the titles of its groups. */
export function listPages(items: DocsItem[], groups: string[] = []): (DocsItem & { href: string; groups: string[] })[] {
  return items.flatMap((item) => (item.items ? listPages(item.items, [...groups, item.title]) : item.href === undefined ? [] : [{ ...item, href: item.href, groups }]));
}

const simple = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
export const splitWords = (text: string) => simple(text).split(/\s+/).filter(Boolean);

/** Keeps the pages that have every word in their title, their groups or their other words. Groups without any go away. */
export function findItems(items: DocsItem[], words: string[], groups = ""): FoundItem[] {
  return items.flatMap((item): FoundItem[] => {
    if (item.items) {
      const inside = findItems(item.items, words, `${groups} ${item.title}`);
      return inside.length ? [{ ...item, items: inside }] : [];
    }
    const title = simple(item.title);
    const missing = words.filter((word) => !title.includes(word));
    const other = item.words?.find((one) => missing.some((word) => simple(one).includes(word)));
    const all = simple([item.title, groups, ...(item.words ?? [])].join(" "));
    return words.every((word) => all.includes(word)) ? [{ ...item, because: other }] : [];
  });
}

/** Cuts a text into parts, and says which ones people typed. */
export function markParts(text: string, words: string[]) {
  const plain = simple(text);
  // An accent can change the length. Then nothing is marked.
  if (!words.length || plain.length !== text.length) return [{ text, isFound: false }];
  const isFound = Array.from({ length: text.length }, () => false);
  for (const word of words) for (let at = plain.indexOf(word); at >= 0; at = plain.indexOf(word, at + 1)) isFound.fill(true, at, at + word.length);
  const parts: { text: string; isFound: boolean }[] = [];
  // Not [...text]: that counts an emoji as one letter, and the marks move away.
  text.split("").forEach((letter, index) => {
    const last = parts.at(-1);
    if (last && last.isFound === isFound[index]) last.text += letter;
    else parts.push({ text: letter, isFound: isFound[index] });
  });
  return parts;
}
