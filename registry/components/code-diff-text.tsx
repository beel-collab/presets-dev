import type { CodeLine, TokenKind } from "@/components/presets/code-block-highlight";
import type { WordPiece } from "@/components/presets/code-diff-lines";
import { cn } from "@/lib/utils";

const tones: Record<TokenKind, string> = {
  plain: "",
  name: "text-blue-ink",
  number: "text-orange-ink",
  keyword: "text-purple-ink",
  string: "text-green-ink",
  punctuation: "text-muted-foreground",
  comment: "text-muted-foreground",
};

interface DiffTextProps {
  text: string;
  /** The same line with its colors. */
  colors?: CodeLine;
  /** The same line, cut where words changed. */
  pieces?: WordPiece[];
  /** For the words that changed. */
  className?: string;
}

/** One line of code. Changed words have one color of their own, all others have the colors of the code. */
export function DiffText({ text, colors, pieces = [{ text, changed: false }], className }: DiffTextProps) {
  const tokens = colors?.text === text ? colors.tokens : [{ kind: "plain" as const, text }];
  const drawn = [];
  let token = 0;
  let used = 0;
  for (const [index, piece] of pieces.entries()) {
    if (piece.changed) {
      drawn.push(
        <span key={index} className={cn("diff-word rounded-[3px]", className)}>
          {piece.text}
        </span>,
      );
    }
    for (let left = piece.text.length; left > 0 && token < tokens.length; ) {
      const part = tokens[token].text.slice(used, used + left);
      if (!piece.changed) {
        drawn.push(
          <span key={`${token} ${used}`} className={tones[tokens[token].kind]}>
            {part}
          </span>,
        );
      }
      left -= part.length;
      used += part.length;
      if (used === tokens[token].text.length) {
        token++;
        used = 0;
      }
    }
  }
  return drawn;
}
