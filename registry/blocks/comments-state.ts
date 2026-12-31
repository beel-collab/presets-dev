import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { type MentionValue, noMentions, trimMentions } from "@/components/presets/mention-input-value";
import type { Reaction } from "@/components/presets/reactions";

export interface CommentPerson {
  id: string;
  name: string;
  src?: string;
}

/** One row in your database. */
export interface Comment {
  id: string;
  /** The id of the comment it answers. Leave it out for the first one of a thread. */
  answerTo?: string;
  author: CommentPerson;
  /** When it was written, as an ISO string. */
  at: string;
  /** The text and who is named in it. */
  body: MentionValue;
  isEdited?: boolean;
  reactions?: Reaction[];
  /** The thread is done. Only on its first comment. */
  isDone?: boolean;
  /** Keep the row, because Undo brings the comment back, and others may have answered it. */
  isDeleted?: boolean;
}

/** What your server has to save. */
export type CommentChange =
  | { type: "add"; comment: Comment }
  | { type: "edit"; id: string; body: MentionValue }
  | { type: "delete" | "restore"; id: string }
  | { type: "react"; id: string; emoji: string; name: string; added: boolean }
  | { type: "done"; id: string; isDone: boolean };

export interface Thread {
  first: Comment;
  answers: Comment[];
}

/** A change that is on its way, or did not arrive. */
export interface Work {
  id: string;
  change: CommentChange;
  isFailed: boolean;
  /** What the server has. */
  before: Partial<Comment>;
  /** What it has when this is saved. */
  after: Partial<Comment>;
}

/** What the box is for: a new comment, an answer in a thread, or a change of a comment. */
export type Writing = { kind: "new" } | { kind: "answer"; thread: string; to: Comment } | { kind: "edit"; comment: Comment };

interface Patch {
  patch: Partial<Comment>;
  /** The comment as the server had it. When that is different, the server knows more than we do. */
  seen: string;
}

const draftKey = (writing: Writing) => (writing.kind === "new" ? "new" : writing.kind === "answer" ? writing.thread : `edit ${writing.comment.id}`);
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

function without<Value>(all: Record<string, Value>, key: string) {
  return Object.fromEntries(Object.entries(all).filter(([one]) => one !== key));
}

function join(first: MentionValue, second?: MentionValue): MentionValue {
  if (!second?.text) return first;
  const move = first.text.length + 1;
  return { text: `${first.text}\n${second.text}`, mentions: [...first.mentions, ...second.mentions.map((one) => ({ ...one, start: one.start + move }))] };
}

export function useComments(server: Comment[], me: CommentPerson, onSave: (change: CommentChange) => Promise<unknown>, timeNow: () => string) {
  const [added, setAdded] = useState<Comment[]>([]);
  const [patches, setPatches] = useState<Record<string, Patch>>({});
  const [work, setWork] = useState<Record<string, Work>>({});
  const [drafts, setDrafts] = useState<Record<string, MentionValue>>({});
  const [writing, setWriting] = useState<Writing>({ kind: "new" });
  const [undoable, setUndoable] = useState<string[]>([]);
  /** One after the other for each comment, so the newest change is the last to arrive. */
  const queue = useRef(new Map<string, Promise<void>>());
  /** What the server really has of things that are on their way. Two quick changes may both fail. */
  const kept = useRef(new Map<string, Partial<Comment>>());

  const base = useMemo(() => {
    const known = new Set(server.map(({ id }) => id));
    return [...server, ...added.filter(({ id }) => !known.has(id))];
  }, [server, added]);

  const latest = useRef(base);
  useLayoutEffect(() => {
    latest.current = base;
  }, [base]);

  const all = useMemo(() => {
    const busy = new Set(Object.values(work).map(({ id }) => id));
    return base.map((comment) => {
      const own = patches[comment.id];
      return own && (busy.has(comment.id) || own.seen === JSON.stringify(comment)) ? { ...comment, ...own.patch } : comment;
    });
  }, [base, patches, work]);

  const threads = useMemo(() => {
    const byId = new Map(all.map((comment) => [comment.id, comment]));
    const groups = new Map<string, Thread>();
    const sorted = [...all].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    const parent = ({ answerTo }: Comment) => (answerTo ? byId.get(answerTo) : undefined);
    for (const comment of sorted) if (!parent(comment)) groups.set(comment.id, { first: comment, answers: [] });
    for (const comment of sorted) {
      let first = parent(comment);
      // There is only one level, so an answer to an answer goes into the same thread.
      for (let steps = 0; first && parent(first) && steps < 20; steps++) first = parent(first);
      if (first) groups.get(first.id)?.answers.push(comment);
    }
    const isShown = ({ id, isDeleted }: Comment) => !isDeleted || undoable.includes(id);
    return [...groups.values()]
      .map(({ first, answers }) => ({ first, answers: answers.filter(isShown) }))
      .filter(({ first, answers }) => isShown(first) || answers.length > 0);
  }, [all, undoable]);

  const find = (id: string) => all.find((comment) => comment.id === id);

  function apply(id: string, patch: Partial<Comment>) {
    const seen = JSON.stringify(base.find((comment) => comment.id === id));
    setPatches((old) => ({ ...old, [id]: { patch: old[id]?.seen === seen ? { ...old[id].patch, ...patch } : patch, seen } }));
  }

  function save(id: string, change: CommentChange, before: Partial<Comment>, after: Partial<Comment>) {
    const kind = change.type === "react" ? `react ${change.emoji}` : change.type === "restore" ? "delete" : change.type;
    const key = `${id} ${kind}`;
    if (!kept.current.has(key)) kept.current.set(key, before);
    const mine: Work = { id, change, before, after, isFailed: false };
    setWork((old) => ({ ...old, [key]: mine }));
    // A newer change of the same kind has taken over.
    const finish = (next?: Work) =>
      setWork((old) => {
        if (old[key] !== mine) return old;
        const rest = without(old, key);
        return next ? { ...rest, [key]: next } : rest;
      });
    const last = queue.current.get(id) ?? Promise.resolve();
    queue.current.set(
      id,
      last.then(async () => {
        try {
          await onSave(change);
          kept.current.set(key, after);
          // Until the server sends this comment again, what people did stays on top.
          const seen = JSON.stringify(latest.current.find((comment) => comment.id === id));
          setPatches((old) => (old[id] ? { ...old, [id]: { ...old[id], seen } } : old));
          finish();
        } catch {
          finish({ ...mine, before: kept.current.get(key) ?? before, isFailed: true });
        }
      }),
    );
  }

  /** Shows the change at once and saves it. */
  function change(comment: Comment, patch: Partial<Comment>, what: CommentChange) {
    const before = Object.fromEntries(Object.keys(patch).map((key) => [key, comment[key as keyof Comment]]));
    apply(comment.id, patch);
    save(comment.id, what, before, patch);
  }

  const setDraft = (key: string, value: MentionValue) => setDrafts((old) => ({ ...old, [key]: value }));
  const key = draftKey(writing);
  const draft = drafts[key] ?? (writing.kind === "edit" ? writing.comment.body : noMentions);

  /** Sends what is in the box. Returns the id of the comment. */
  function send() {
    const body = trimMentions(draft);
    if (!body.text) return;
    setDraft(key, noMentions);
    setWriting({ kind: "new" });
    if (writing.kind === "edit") {
      const { comment } = writing;
      setDrafts((old) => without(old, key));
      if (JSON.stringify(body) !== JSON.stringify(comment.body)) change(comment, { body, isEdited: true }, { type: "edit", id: comment.id, body });
      return comment.id;
    }
    const comment: Comment = { id: newId(), author: me, at: timeNow(), body, ...(writing.kind === "answer" && { answerTo: writing.thread }) };
    setAdded((old) => [...old, comment]);
    save(comment.id, { type: "add", comment }, {}, {});
    return comment.id;
  }

  function write(next: Writing, text?: MentionValue) {
    if (text) setDraft(draftKey(next), text);
    // An answer to somebody further down starts with their name.
    if (next.kind === "answer" && next.to.id !== next.thread && next.to.author.id !== me.id && !drafts[next.thread]?.text) {
      const { id, name } = next.to.author;
      setDraft(next.thread, { text: `@${name} `, mentions: [{ sign: "@", id, name, start: 0 }] });
    }
    setWriting(next);
  }

  /** Takes back a change that was not saved. A comment that was not sent goes back into the box. */
  function giveUp(failed: Work) {
    setWork((old) => Object.fromEntries(Object.entries(old).filter(([, one]) => one !== failed)));
    if (failed.change.type === "react") {
      // The other reactions of this comment may be saved, so only this one goes back.
      const { emoji } = failed.change;
      const old = failed.before.reactions?.find((one) => one.emoji === emoji);
      const now = find(failed.id)?.reactions ?? [];
      const isThere = now.some((one) => one.emoji === emoji);
      return apply(failed.id, { reactions: old ? (isThere ? now.map((one) => (one.emoji === emoji ? old : one)) : [...now, old]) : now.filter((one) => one.emoji !== emoji) });
    }
    if (failed.change.type !== "add") return apply(failed.id, failed.before);
    const comment = find(failed.id) ?? failed.change.comment;
    const { answerTo } = comment;
    const to = answerTo ? find(answerTo) : undefined;
    setAdded((old) => old.filter(({ id }) => id !== comment.id));
    setDrafts((old) => ({ ...old, [answerTo ?? "new"]: join(comment.body, old[answerTo ?? "new"]) }));
    setWriting(answerTo && to ? { kind: "answer", thread: answerTo, to } : { kind: "new" });
  }

  return {
    threads,
    count: threads.reduce((sum, { first, answers }) => sum + [first, ...answers].filter(({ isDeleted }) => !isDeleted).length, 0),
    workOf: (id: string) => Object.values(work).filter((one) => one.id === id),
    isOwnNew: (id: string) => added.some((comment) => comment.id === id),
    hasDraft: (thread: string) => Boolean(drafts[thread]?.text.trim()),
    writing,
    draftKey: key,
    draft,
    setDraft: (value: MentionValue) => setDraft(key, value),
    write,
    /** Closes an answer or an edit. The text of an answer stays, and comes back with the next press on Answer. */
    stopWriting() {
      if (writing.kind === "edit") setDrafts((old) => without(old, key));
      setWriting({ kind: "new" });
    },
    send,
    retry: (failed: Work) => save(failed.id, failed.change, failed.before, failed.after),
    giveUp,
    remove(comment: Comment) {
      setUndoable((old) => [...old, comment.id]);
      if (writing.kind === "edit" && writing.comment.id === comment.id) setWriting({ kind: "new" });
      change(comment, { isDeleted: true }, { type: "delete", id: comment.id });
    },
    restore: (comment: Comment) => change(comment, { isDeleted: false }, { type: "restore", id: comment.id }),
    react: (comment: Comment, reactions: Reaction[], { emoji, name, added: isAdded }: { emoji: string; name: string; added: boolean }) =>
      change(comment, { reactions }, { type: "react", id: comment.id, emoji, name, added: isAdded }),
    setDone: (comment: Comment, isDone: boolean) => change(comment, { isDone }, { type: "done", id: comment.id, isDone }),
  };
}

export type CommentsState = ReturnType<typeof useComments>;
