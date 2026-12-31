/** Someone or something that was named in a text. */
export interface Mention {
  /** The sign in front of the name, such as "@". */
  sign: string;
  id: string;
  name: string;
  /** Where the sign is in the text. */
  start: number;
}

/** A plain text and who was named in it. Save both together, for example as JSON. */
export interface MentionValue {
  text: string;
  mentions: Mention[];
}

/** An empty box. Set the value to this after sending. */
export const noMentions: MentionValue = { text: "", mentions: [] };

export const endOf = ({ sign, name, start }: Mention) => start + sign.length + name.length;

/** The mentions that are really in the text, in order. When the text was trimmed or changed after saving, it looks for the name again. */
export function checkMentions({ text, mentions }: MentionValue): Mention[] {
  const found: Mention[] = [];
  let from = 0;
  for (const mention of [...mentions].sort((a, b) => a.start - b.start)) {
    if (!mention.name) continue;
    const words = mention.sign + mention.name;
    const start = mention.start >= from && text.startsWith(words, mention.start) ? mention.start : text.indexOf(words, from);
    if (start < 0) continue;
    from = start + words.length;
    found.push({ ...mention, start });
  }
  return found;
}

/** Cuts the text into plain pieces and mentions, to draw it yourself. */
export function splitMentions(value: MentionValue): (string | Mention)[] {
  const parts: (string | Mention)[] = [];
  let from = 0;
  for (const mention of checkMentions(value)) {
    if (mention.start > from) parts.push(value.text.slice(from, mention.start));
    parts.push(mention);
    from = endOf(mention);
  }
  if (from < value.text.length) parts.push(value.text.slice(from));
  return parts;
}

/** Takes away the spaces and empty lines around the text. The mentions move along. */
export function trimMentions(value: MentionValue): MentionValue {
  const cut = value.text.length - value.text.trimStart().length;
  return { text: value.text.trim(), mentions: checkMentions(value).map((mention) => ({ ...mention, start: mention.start - cut })) };
}

/** Reads the box out of a form that was sent, also on the server. `name` is the name of the box. */
export function readMentionForm(data: FormData, name: string): MentionValue {
  // Browsers send every new line as two characters.
  const text = String(data.get(name) ?? "").replaceAll("\r\n", "\n");
  let sent: unknown;
  try {
    sent = JSON.parse(String(data.get(`${name}-mentions`) ?? "[]"));
  } catch {}
  const mentions = (Array.isArray(sent) ? sent : [])
    .filter((one) => one && [one.sign, one.id, one.name].every((part) => typeof part === "string"))
    .map(({ sign, id, name: called, start }) => ({ sign, id, name: called, start: Number(start) }));
  return { text, mentions: checkMentions({ text, mentions }) };
}

/** Finds out what changed in the text and moves the mentions along. `caret` is where it stands after the change. */
export function moveMentions({ text: before, mentions }: MentionValue, after: string, caret: number) {
  // What is behind the caret did not change, except when undo selects something.
  let behind = after.length - caret;
  if (behind > before.length || before.slice(before.length - behind) !== after.slice(caret)) {
    const most = Math.min(before.length, after.length);
    behind = 0;
    while (behind < most && before[before.length - 1 - behind] === after[after.length - 1 - behind]) behind++;
  }
  const most = Math.min(before.length, after.length) - behind;
  let front = 0;
  while (front < most && before[front] === after[front]) front++;

  const kept: Mention[] = [];
  let hit: Mention | undefined;
  for (const mention of mentions) {
    if (endOf(mention) <= front) kept.push(mention);
    else if (mention.start >= before.length - behind) kept.push({ ...mention, start: mention.start + after.length - before.length });
    else hit = mention;
  }
  const isDeletion = front + behind === after.length;
  // What is left of a name that was only partly deleted.
  const left = hit && isDeletion ? { start: Math.min(hit.start, front), end: front + Math.max(0, endOf(hit) - (before.length - behind)) } : undefined;
  return { mentions: kept, left: left && left.end > left.start ? left : undefined };
}
