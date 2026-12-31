export interface HelpArticle {
  /** Part of the address, such as #skip-a-delivery. Do not change it later, or old links break. */
  id: string;
  topic: string;
  /** The question, as people ask it. */
  title: string;
  /** The whole answer in one to three sentences. The search shows it. */
  answer: string;
  updated: string;
  /** Other words people use for this. They are only for the search. */
  keywords: string;
  sections: { title: string; /** Markdown. */ text: string }[];
}

export interface HelpTopic {
  /** The same words as `topic` in the articles. */
  name: string;
  /** Classes for its color, such as "bg-blue-soft text-blue-ink". */
  tint: string;
  /** An SVG path on a 24 by 24 grid. */
  icon: string;
}

/** How people reach a person. */
export interface HelpPerson {
  email: string;
  phone: string;
  /** Such as "Monday to Friday, 8 AM to 6 PM". */
  hours: string;
  /** Such as "We answer within two hours." */
  speed: string;
}

export interface Found {
  article: HelpArticle;
  /** The passage that answers best. */
  passage: string;
  /** The heading it is under. Undefined for the short answer of the article. */
  section?: number;
}

const small = new Set("a an and are at be can could do does for from get have how i in is it me my not of on or our please that the there this to was we what when where which will with you your".split(" "));

/** Words without capitals, accents and the usual endings, so "skipping" finds "skip". */
const wordsOf = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f’']/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
const stem = (word: string) => (word.length > 4 ? word.replace(/(?:ies|ing|ed|es|s|y|e)$/, "").replace(/(.)\1$/, "$1") : word);

export const plain = (markdown: string) => markdown.replace(/^\s*(?:\d+\.|-)\s+/gm, "").replace(/\|[\s|:-]*\||\|/g, " ").replace(/\*+/g, "").replace(/\s+/g, " ").trim();

/** What people really look for, without words such as "how do I". */
export const searchWords = (search: string) => wordsOf(search).filter((word) => !small.has(word)).map(stem);

const isMatch = (word: string, wanted: string) => word.startsWith(wanted) || (wanted.length > 4 && stem(word) === wanted);
const everything = ({ title, answer, keywords, topic, sections }: HelpArticle) => [title, answer, keywords, topic, ...sections.flatMap((section) => [section.title, plain(section.text)])].join(" ");

/** Every article that fits, best first, with the passage to show. */
export function findAnswers(articles: HelpArticle[], search: string): Found[] {
  const words = searchWords(search);
  if (words.length === 0) return [];
  const has = (text: string, wanted: string) => wordsOf(text).some((word) => isMatch(word, wanted));
  const texts = articles.map(everything);
  // A word that is in every article, such as the name of the product, says little.
  const weights = words.map((wanted) => Math.log(1 + articles.length / (1 + texts.filter((text) => has(text, wanted)).length)));
  const score = (text: string) => words.reduce((sum, wanted, index) => sum + (has(text, wanted) ? weights[index] : 0), 0);

  return articles
    .flatMap((article, index) => {
      const missing = words.filter((wanted) => !has(texts[index], wanted)).length;
      // At least half of the words have to be there.
      if (missing * 2 > words.length || missing === words.length) return [];
      const title = score(article.title);
      const passages = [
        { passage: article.answer, section: undefined, points: score(article.answer) + title * 1.5 + 0.1 },
        ...article.sections.map((section, at) => ({ passage: plain(section.text), section: at, points: score(section.text) + score(section.title) * 1.5 })),
      ];
      const best = passages.reduce((first, next) => (next.points > first.points ? next : first));
      return [{ article, passage: best.passage, section: best.section, points: title * 3 + score(article.keywords) * 2 + best.points * 2 + score(texts[index]) }];
    })
    .sort((a, b) => b.points - a.points);
}

/** Cuts a text into parts, so the words people searched for can be marked. */
export function markWords(text: string, search: string) {
  const words = searchWords(search);
  return text.split(/([\p{L}\p{N}’']+)/u).map((part, index) => ({ text: part, isFound: index % 2 === 1 && wordsOf(part).some((word) => words.some((wanted) => isMatch(word, wanted))) }));
}
