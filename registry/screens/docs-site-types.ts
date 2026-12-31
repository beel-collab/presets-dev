import type { Language } from "@/components/presets/docs-site-language";

export type Sample = Record<Language, string>;

export interface DocsPart {
  title: string;
  /** Markdown. */
  text: string;
  /** The same code in every language. */
  sample?: Sample;
  /** Something to know or to be careful about. */
  note?: { type: "info" | "warning"; title: string; text: string };
  /** What the server sends back. */
  answer?: { title: string; code: string };
  /** Markdown under the code. */
  more?: string;
}

export interface DocsPage {
  id: string;
  group: string;
  /** The name in the side list. */
  name: string;
  title: string;
  intro: string;
  /** Other words that people search for. */
  words?: string;
  parts: DocsPart[];
}
