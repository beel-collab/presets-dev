export interface PromptOption {
  /** Without the / or @, such as "summarize" or "Lena Hoff". */
  name: string;
  description?: string;
}

interface Search {
  options: PromptOption[];
  sign: string;
  /** Where the / or @ is, and where the caret is. */
  start: number;
  end: number;
}

/** The place in the text where the list opens. It keeps the last place, so a list that closes does not jump. */
export function createMark() {
  let element: HTMLElement | null = null;
  let last = { x: 0, y: 0, width: 0, height: 0, top: 0, right: 0, bottom: 0, left: 0 };
  const setElement = (next: HTMLElement | null) => {
    element = next;
  };
  const anchor = {
    getBoundingClientRect() {
      if (element) last = element.getBoundingClientRect();
      return last;
    },
  };
  return [setElement, anchor] as const;
}

/** Looks for a / at the start of the text, or an @ at the start of a word, right before the caret. */
export function findSearch(text: string, caret: number, commands: PromptOption[], mentions: PromptOption[]): Search | undefined {
  const match = text.slice(0, caret).match(/(?:^|\s)([@/])([^\s@/]*)$/);
  if (!match) return;
  const [, sign, typed] = match;
  const start = caret - typed.length - 1;
  if (sign === "/" && text.slice(0, start).trim()) return;
  const wanted = typed.toLocaleLowerCase();
  const options = (sign === "/" ? commands : mentions).filter(({ name }) =>
    name.toLocaleLowerCase().split(/[\s-]/).some((word) => word.startsWith(wanted)) || name.toLocaleLowerCase().startsWith(wanted),
  );
  return options.length ? { options, sign, start, end: caret } : undefined;
}

/** Puts a soft background behind the commands and names in the text. */
export function markNames(text: string, commands: PromptOption[], mentions: PromptOption[]) {
  const names = mentions.map(({ name }) => `@${name}`).sort((a, b) => b.length - a.length);
  const command = commands.find(({ name }) => text.split(/\s/, 1)[0] === `/${name}`);
  if (command) names.push(`/${command.name}`);
  if (!names.length) return text;
  const pattern = new RegExp(`(${names.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`);
  return text.split(pattern).map((part, index) =>
    index % 2 ? (
      <mark key={index} className="rounded-[0.35em] bg-chosen box-decoration-clone py-0.5 text-transparent shadow-[0_0_0_1px] shadow-chosen">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
