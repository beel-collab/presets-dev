export interface Match {
  score: number;
  /** The letters of the title that matched. */
  letters: number[];
}

/** Lower case without accents, one character for each character, so positions stay the same. */
function plain(text: string) {
  return Array.from({ length: text.length }, (_, index) => text[index].normalize("NFD")[0].toLowerCase()).join("");
}

function startsWord(text: string, index: number) {
  return index === 0 || !/[\p{L}\p{N}]/u.test(text[index - 1]);
}

/** Finds the letters in order. After a gap the next one must start a word or be close, so "cpl" finds "Copy page link" but "cat" does not find "Create a list". */
function inOrder(word: string, text: string, letters: number[] = []): number[] | null {
  if (letters.length === word.length) return letters;
  const last = letters.at(-1) ?? -1;
  const next: { index: number; rank: number }[] = [];
  for (let index = text.indexOf(word[letters.length], last + 1); index >= 0; index = text.indexOf(word[letters.length], index + 1)) {
    if (last >= 0 && index === last + 1) next.push({ index, rank: 0 });
    else if (startsWord(text, index)) next.push({ index, rank: 1 });
    else if (last >= 0 && index - last <= 2) next.push({ index, rank: 2 });
  }
  for (const { index } of next.sort((a, b) => a.rank - b.rank)) {
    const found = inOrder(word, text, [...letters, index]);
    if (found) return found;
  }
  return null;
}

function matchWord(word: string, title: string, more: string): Match | null {
  const places: number[] = [];
  for (let at = title.indexOf(word); at >= 0; at = title.indexOf(word, at + 1)) places.push(at);
  const at = places.find((place) => startsWord(title, place)) ?? places[0];
  if (at !== undefined) {
    return {
      score: (startsWord(title, at) ? 100 : 60) + (at === 0 ? 20 : 0) - at / 10,
      letters: Array.from(word, (_, index) => at + index),
    };
  }
  const loose = inOrder(word, title);
  if (loose) return { score: 45 - (loose[loose.length - 1] - loose[0] - word.length) / 10, letters: loose };
  if (word.length > 1 && more.split(" ").some((other) => other.startsWith(word))) return { score: 30, letters: [] };
  // One wrong, extra or swapped letter.
  if (word.length > 3) {
    for (let skip = 1; skip < word.length; skip++) {
      const fixed = inOrder(word.slice(0, skip) + word.slice(skip + 1), title);
      if (fixed) return { score: 15, letters: fixed };
    }
  }
  return null;
}

/** Every word of the search has to be somewhere. Higher scores are better. */
export function matchTitle(search: string, title: string, keywords = ""): Match | null {
  const [text, more] = [plain(title), plain(keywords)];
  const letters = new Set<number>();
  let score = 0;
  for (const word of plain(search).split(/\s+/).filter(Boolean)) {
    const match = matchWord(word, text, more);
    if (!match) return null;
    score += match.score;
    match.letters.forEach((letter) => letters.add(letter));
  }
  // The shorter of two equal matches is the closer one.
  return { score: score - text.length / 20, letters: [...letters].sort((a, b) => a - b) };
}
