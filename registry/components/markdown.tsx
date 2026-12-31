"use client";

import { type ComponentProps, Fragment, memo, type ReactNode } from "react";
import { CodeBlock } from "@/components/presets/code-block";
import { type Block, parseBlocks } from "@/components/presets/markdown-blocks";
import { ScrollFade } from "@/components/presets/scroll-fade";
import { cn } from "@/lib/utils";

export interface MarkdownProps extends Omit<ComponentProps<"div">, "children"> {
  /** The markdown. Pass all of it each time more arrives, not only the new part. */
  text: string;
  /** The text is still arriving. Hides marks that are half finished and fades new words in. */
  streaming?: boolean;
  /** Draws a source mark such as [2]. Without it the mark stays as text. Define it outside your component. */
  renderSource?: (number: number) => ReactNode;
}

interface Shared {
  renderSource?: MarkdownProps["renderSource"];
}

export function Markdown({ text, streaming = false, renderSource, className, ...props }: MarkdownProps) {
  return (
    <div
      data-slot="markdown"
      className={cn("flex min-w-0 flex-col gap-4 text-sm leading-[1.7] text-pretty wrap-break-word", className)}
      {...props}
    >
      <style href="markdown" precedence="default">
        {"@keyframes markdown-in { from { opacity: 0 } }"}
      </style>
      <Blocks text={text} live={streaming} renderSource={renderSource} depth={0} />
    </div>
  );
}

interface BlocksProps extends Shared {
  text: string;
  /** The end of this text is still growing. */
  live: boolean;
  depth: number;
}

const Blocks = memo(function Blocks({ text, live, depth, renderSource }: BlocksProps) {
  // An answer can go wrong and nest without end. Past a few levels it is shown as text.
  if (depth > 6) return <p>{text}</p>;
  const blocks = parseBlocks(text, live);
  return blocks.map((block, index) => (
    <BlockView
      key={index}
      block={block}
      live={live && index === blocks.length - 1}
      // The block before the last keeps its fading words a little longer, so they can finish.
      fading={live && index >= blocks.length - 2}
      depth={depth}
      renderSource={renderSource}
    />
  ));
});

interface BlockViewProps extends Shared {
  block: Block;
  live: boolean;
  fading: boolean;
  depth: number;
}

// A finished block has the same source each time, so it is not drawn again while the rest arrives.
const BlockView = memo(
  function BlockView({ block, live, fading, depth, renderSource }: BlockViewProps) {
    const inline = (text: string, end = live) => readInline(text, { live: end, fading, renderSource, depth: 0 });
    // The direction follows the text, so an Arabic or Hebrew answer starts on the right.
    const dir = depth === 0 ? "auto" : undefined;

    switch (block.kind) {
      case "paragraph":
        return <p dir={dir}>{inline(block.text)}</p>;
      case "heading": {
        const Tag = `h${Math.min(block.level + 1, 6)}` as "h2";
        return (
          <Tag
            dir={dir}
            className={cn("mt-3 leading-snug font-semibold text-balance first:mt-0", block.level === 1 ? "text-xl" : block.level === 2 ? "text-lg" : "text-base")}
          >
            {inline(block.text)}
          </Tag>
        );
      }
      case "rule":
        return <hr className="my-2" />;
      case "code":
        return <CodeBlock code={block.code} lang={block.lang || undefined} />;
      case "quote":
        return (
          <blockquote dir={dir} className="flex flex-col gap-3 border-s-[3px] border-border ps-4 text-muted-foreground">
            <Blocks text={block.text} live={live} depth={depth + 1} renderSource={renderSource} />
          </blockquote>
        );
      case "list": {
        const List = block.start === undefined ? "ul" : "ol";
        const last = block.items.length - 1;
        return (
          <List
            dir={dir}
            start={block.start}
            className={cn(
              "flex flex-col gap-1.5 ps-6 marker:text-muted-foreground",
              block.start === undefined ? "list-disc [[data-slot=markdown]_ul_&]:list-[circle]" : "list-decimal marker:tabular-nums",
            )}
          >
            {block.items.map((item, index) => (
              <li key={index} className={cn("ps-1", item.done !== undefined && "relative list-none")}>
                {item.done !== undefined && <TaskMark done={item.done} />}
                <div className="flex min-w-0 flex-col gap-1.5 [&>[data-slot=code-block]]:my-1.5">
                  <Blocks text={item.text} live={live && index === last} depth={depth + 1} renderSource={renderSource} />
                </div>
              </li>
            ))}
          </List>
        );
      }
      case "table":
        return (
          <div className="overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
            <ScrollFade />
            <div
              role="group"
              aria-label="Table"
              tabIndex={0}
              data-scroll-fade=""
              className="overflow-x-auto rounded-xl -outline-offset-2 outline-ring [scrollbar-width:thin] focus-visible:outline-2"
            >
              <table className="w-full text-sm leading-normal">
                <thead className="border-b bg-muted">
                  <tr>
                    {block.head.map((cell, column) => (
                      <th key={column} scope="col" style={{ textAlign: block.align[column] ?? "start" }} className="px-2 py-2.5 align-bottom font-semibold first:ps-4 last:pe-4 sm:px-4">
                        {inline(cell, false)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {block.rows.map((row, index) => (
                    <tr key={index} className={cn(fading && arriving)}>
                      {row.map((cell, column) => (
                        <td key={column} style={{ textAlign: block.align[column] ?? "start" }} className="min-w-18 px-2 py-2.5 align-top tabular-nums first:ps-4 last:pe-4 sm:min-w-28 sm:px-4">
                          {inline(cell, false)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
    }
  },
  (before, after) =>
    before.block.source === after.block.source &&
    before.live === after.live &&
    before.fading === after.fading &&
    before.renderSource === after.renderSource,
);

const arriving = "motion-safe:[animation:markdown-in_400ms_ease-out]";

function TaskMark({ done }: { done: boolean }) {
  return (
    <span
      role="img"
      aria-label={done ? "Done" : "Not done"}
      className={cn(
        "absolute start-[-1.375rem] top-[0.4em] grid size-4 place-items-center rounded-sm border border-muted-foreground",
        done && "border-success bg-success text-card",
      )}
    >
      {done && (
        <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      )}
    </span>
  );
}

interface InlineOptions extends Shared {
  live: boolean;
  fading: boolean;
  depth: number;
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: "\u00a0", "#39": "'" };
const letter = /[\p{L}\p{N}]/u;

/** Turns bold, italic, code, links and source marks into elements. Everything else stays text, also HTML. */
function readInline(text: string, options: InlineOptions): ReactNode[] {
  const { live, fading, renderSource, depth } = options;
  if (depth > 8) return [text];
  // A mark at the very end is half of something. Its other half is on the way.
  if (live) text = text.replace(/(?:[*_~]{1,3}|\\|!|<b?r?|&\w{0,5})$/, "");
  const inner = { ...options, depth: depth + 1 };
  const nodes: ReactNode[] = [];
  const neverClosed = new Set<string>();
  let pieces = 0;
  let plain = "";
  let at = 0;

  function flush() {
    if (!plain) return;
    // Each word fades in once, when it first appears. Its place in the list is its key, so it never starts over.
    if (fading) nodes.push(...plain.split(/(?<=\s)(?=\S)/).map((word, index) => <span key={`${pieces}-${index}`} className={arriving}>{word}</span>));
    else nodes.push(plain);
    plain = "";
  }
  function push(node: ReactNode) {
    flush();
    nodes.push(<Fragment key={pieces++}>{node}</Fragment>);
  }

  while (at < text.length) {
    const rest = text.slice(at);
    const before = text[at - 1] ?? " ";
    let match: RegExpMatchArray | null;

    if ((match = rest.match(/^\\([!-/:-@[-`{-~])/))) {
      plain += match[1];
    } else if ((match = rest.match(/^(?: {2,}|\\)\n\s*|^<br\s*\/?>/i))) {
      push(<br />);
    } else if ((match = rest.match(/^&(\w+|#39);/)) && entities[match[1]]) {
      plain += entities[match[1]];
    } else if ((match = rest.match(/^(`+)(?!`)([\s\S]*?[^`])\1(?!`)/)) || (live && (match = rest.match(/^(`+)(?!`)([\s\S]*)$/)))) {
      // Two backticks can hold one. Then there is a space on both sides, which is not part of the code.
      const code = match[2].replace(/\n/g, " ").replace(/^ (.*\S.*) $/, "$1");
      if (code) {
        push(<code className="rounded-[6px] bg-foreground/7 box-decoration-clone px-1.5 py-0.5 font-mono text-[0.875em]">{code}</code>);
      }
    } else if (renderSource && (match = rest.match(/^\[(\d{1,3})\](?!\()/))) {
      // Right after the word, so the mark never starts a line alone.
      plain = plain.trimEnd();
      push(renderSource(Number(match[1])));
    } else if (live && renderSource && (match = rest.match(/^\[\d{0,3}$/))) {
      // The start of a source mark.
    } else if ((match = rest.match(/^!?\[((?:[^[\]\\]|\\.|\[[^[\]]{0,200}\]){1,1000})\]\(\s*<?((?:[^\s()<>]|\([^\s()]*\))*)>?(?:\s+["'(][^\n]{0,300}?["')])?\s*\)/))) {
      push(<SafeLink href={match[2]}>{readInline(match[1], { ...inner, live: false })}</SafeLink>);
    } else if (live && (match = rest.match(/^!?\[((?:[^[\]\\]|\\.){0,1000})(?:\](?:\((?:[^()\n]|\([^()\n]*\)?)*)?)?$/))) {
      // A link shows its text at once. The address follows when all of it is here.
      push(<span className={linkLook}>{readInline(match[1], inner)}</span>);
    } else if ((match = rest.match(/^<((?:https?:\/\/|mailto:)[^\s<>]+)>/i))) {
      push(<SafeLink href={match[1]}>{match[1].replace(/^mailto:/i, "")}</SafeLink>);
    } else if (!letter.test(before) && (match = rest.match(/^https?:\/\/[^\s<>]*[^\s<>.,;:!?"'*_~)\]]\/?/i))) {
      push(<SafeLink href={match[0]}>{match[0]}</SafeLink>);
    } else if ((match = rest.match(/^(\*{1,3}|_{1,3}|~~)(?=\S)/)) && (match[1][0] !== "_" || !letter.test(before))) {
      const mark = match[1];
      const inside = at + mark.length;
      let end = neverClosed.has(mark) ? -1 : findEnd(text, inside, mark);
      if (end === -1) neverClosed.add(mark);
      // An open mark counts as closed while the text arrives, so bold text is bold from its first letter.
      if (end === -1 && live && !letter.test(before)) end = text.length;
      if (end === -1) plain += mark;
      else {
        const children = readInline(text.slice(inside, end), { ...inner, live: live && end === text.length });
        if (mark === "~~") push(<del className="text-muted-foreground">{children}</del>);
        else if (mark.length === 1) push(<em>{children}</em>);
        else push(<strong className="font-semibold">{mark.length === 3 ? <em>{children}</em> : children}</strong>);
        at = end + mark.length;
        continue;
      }
    } else {
      // Skips to the next letter that could mean something.
      match = rest.match(/^[^\\`*_~[\]!<&\n h]+/) ?? [rest[0]];
      plain += match[0] === "\n" ? " " : match[0];
    }
    at += match[0].length;
  }
  flush();
  return nodes;
}

/** Where a mark such as ** closes, or -1. Marks inside code do not count. */
function findEnd(text: string, from: number, mark: string) {
  for (let at = from; at < text.length; at++) {
    if (text[at] === "\\") at++;
    else if (text[at] === "`") {
      const code = text.slice(at).match(/^(`+)(?!`)[\s\S]*?[^`]\1(?!`)/);
      if (code) at += code[0].length - 1;
    } else if (text[at] === mark[0]) {
      let end = at;
      while (text[end] === mark[0]) end++;
      const size = end - at;
      const fits = size === mark.length || size >= 3;
      if (fits && at > from && !/\s/.test(text[at - 1]) && (mark[0] !== "_" || !letter.test(text[end] ?? ""))) return end - mark.length;
      at = end - 1;
    }
  }
  return -1;
}

const linkLook = "text-chosen-ink underline decoration-current/35 underline-offset-[3px]";

/** Only opens web pages and mail. A link with any other address, such as javascript:, is shown as text. */
function SafeLink({ href, children }: { href: string; children: ReactNode }) {
  if (!/^(?:https?:\/\/[^/]|mailto:.)/i.test(href)) return children;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer nofollow"
      className={cn(linkLook, "rounded-xs outline-ring transition-colors hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none")}
    >
      {children}
    </a>
  );
}
