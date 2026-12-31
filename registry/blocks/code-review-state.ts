"use client";

import { useMemo, useState } from "react";
import { codeAt, type Edit, editText } from "@/components/presets/code-review-lines";
import {
  count,
  type OutgoingReview,
  type ReviewComment,
  type ReviewFile,
  type ReviewPerson,
  type ReviewPlace,
  type ReviewThread,
  type ReviewUpdate,
  type Verdict,
  type Words,
} from "@/components/presets/code-review-types";

/** Something made here. It is a draft until the review is sent. A new thread also has a place. */
interface Own extends Words {
  id: string;
  threadId: string;
  place?: ReviewPlace;
  sent?: boolean;
}

/** A box people write in. The key says where: "new ID", "reply THREAD" or "edit COMMENT". */
export interface Writing extends Words {
  place?: ReviewPlace;
}

export interface Notice {
  text: string;
  error?: boolean;
  undo?: () => void;
}

/** Shown at once, before the server knows. It only counts while the server still has the old value, so news from there wins. */
type Ahead = Record<string, { was: unknown; now: unknown }>;

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const without = <Value>(record: Record<string, Value>, key: string) => Object.fromEntries(Object.entries(record).filter(([own]) => own !== key));
const stamp = ({ text, suggestion }: Words) => JSON.stringify([text, suggestion]);
const nothing = "Your change could not be saved, so it is back as it was. Try again.";

interface Options {
  files: ReviewFile[];
  threads: ReviewThread[];
  viewer: ReviewPerson;
  onSend: (review: OutgoingReview) => unknown;
  onUpdate: (update: ReviewUpdate) => unknown;
}

export function useReview({ files: givenFiles, threads: givenThreads, viewer, onSend, onUpdate }: Options) {
  const [own, setOwn] = useState<Own[]>([]);
  const [ahead, setAhead] = useState<Ahead>({});
  const [writing, setWriting] = useState<Record<string, Writing>>({});
  const [saving, setSaving] = useState<string>();
  const [summary, setSummary] = useState("");
  const [sending, setSending] = useState(false);
  const [verdict, setVerdict] = useState<Verdict>();
  const [notice, setNotice] = useState<Notice>();

  const { files, threads } = useMemo(() => {
    const look = <Value>(key: string, given: Value, was: unknown = given) => (ahead[key]?.was === was ? (ahead[key].now as Value) : given);
    const words = ({ id, text, suggestion }: Words & { id: string }) => look<Words>(`edit ${id}`, { text, suggestion }, stamp({ text, suggestion }));
    const known = new Set(givenThreads.flatMap(({ comments }) => comments.map(({ id }) => id)));
    // When the server sends back a comment made here, its own copy takes over.
    const left = own.filter(({ id }) => !known.has(id));
    const toComment = (one: Own): ReviewComment => ({ id: one.id, author: viewer, draft: !one.sent, applied: look(`apply ${one.id}`, false), ...words(one) });
    const threads: ReviewThread[] = givenThreads.map((thread) => ({
      ...thread,
      resolved: look(`resolve ${thread.id}`, Boolean(thread.resolved)),
      comments: [
        ...thread.comments.map((comment) => ({
          ...comment,
          ...words(comment),
          applied: look(`apply ${comment.id}`, Boolean(comment.applied)),
        })),
        ...left.filter(({ threadId }) => threadId === thread.id).map(toComment),
      ],
    }));
    for (const { place, threadId } of left) {
      if (!place) continue;
      threads.push({ ...place, id: threadId, resolved: look(`resolve ${threadId}`, false), comments: left.filter((one) => one.threadId === threadId).map(toComment) });
    }
    return { threads, files: givenFiles.map((file) => ({ ...file, viewed: look(`view ${file.path}`, Boolean(file.viewed)) })) };
  }, [givenFiles, givenThreads, own, ahead, viewer]);

  const drafts = own.filter(({ sent }) => !sent);

  /** The suggestions that are in the code of a file. */
  function editsOf(path: string, all = threads): Edit[] {
    return all
      .filter((thread) => thread.path === path)
      .flatMap(({ from, to, comments }) => comments.flatMap(({ id, applied, suggestion }) => (applied && suggestion !== undefined ? [{ id, from, to, text: suggestion }] : [])));
  }

  async function save(update: ReviewUpdate, key: string, was: unknown, now: unknown) {
    const before = ahead[key];
    const mine = { was, now };
    setNotice(undefined);
    setAhead((old) => ({ ...old, [key]: mine }));
    try {
      await onUpdate(update);
    } catch {
      setAhead((old) => (old[key] !== mine ? old : before ? { ...old, [key]: before } : without(old, key)));
      setNotice({ text: nothing, error: true });
    }
  }

  function view({ path, viewed }: ReviewFile) {
    return save({ type: "view", path, viewed: !viewed }, `view ${path}`, Boolean(givenFiles.find((file) => file.path === path)?.viewed), !viewed);
  }

  function resolve({ id, resolved }: ReviewThread) {
    return save({ type: "resolve", threadId: id, resolved: !resolved }, `resolve ${id}`, Boolean(givenThreads.find((thread) => thread.id === id)?.resolved), !resolved);
  }

  function apply({ path }: ReviewPlace, { id }: ReviewComment) {
    const applied = !editsOf(path).some((edit) => edit.id === id);
    const next = threads.map((thread) => ({ ...thread, comments: thread.comments.map((comment) => (comment.id === id ? { ...comment, applied } : comment)) }));
    const after = editText(givenFiles.find((file) => file.path === path)?.after ?? "", editsOf(path, next));
    const given = givenThreads.flatMap(({ comments }) => comments).find((comment) => comment.id === id)?.applied;
    return save({ type: "apply", commentId: id, applied, path, after }, `apply ${id}`, Boolean(given), applied);
  }

  /** Opens a box, or finds the one that is open there. Returns its key. */
  function write(target: ReviewPlace | string, start: Words = { text: "" }) {
    if (typeof target === "string") {
      if (!writing[target]) setWriting({ ...writing, [target]: start });
      return target;
    }
    const same = Object.entries(writing).find(([, { place }]) => place && place.path === target.path && place.side === target.side && place.from === target.from && place.to === target.to);
    if (same) return same[0];
    const key = `new ${newId()}`;
    // Empty boxes go away by themselves. Boxes with words stay.
    const kept = Object.entries(writing).filter(([, one]) => !one.place || isWritten(one));
    setWriting({ ...Object.fromEntries(kept), [key]: { ...start, place: target } });
    setNotice(undefined);
    return key;
  }

  /** Something is in it that would be lost. */
  function isWritten({ text, suggestion, place }: Writing) {
    const file = place && givenFiles.find(({ path }) => path === place.path);
    return Boolean(text.trim()) || (suggestion !== undefined && !(file && codeAt(file, place) === suggestion));
  }

  const type = (key: string, words: Words) => setWriting((old) => ({ ...old, [key]: { place: old[key]?.place, ...words } }));

  function cancel(key: string, changed: boolean) {
    const old = writing[key];
    setWriting(without(writing, key));
    setNotice(changed ? { text: "What you wrote is gone.", undo: () => setWriting((now) => ({ ...now, [key]: old })) } : undefined);
  }

  /** Puts what is written in the draft review. A comment that others already see is changed at once. */
  async function add(key: string) {
    const [kind, id] = [key.slice(0, key.indexOf(" ")), key.slice(key.indexOf(" ") + 1)];
    const { place, text, suggestion } = writing[key];
    const draft = drafts.find((one) => one.id === id);
    const lines = place ?? threads.find((thread) => thread.id === id || thread.comments.some((comment) => comment.id === id));
    const file = lines && givenFiles.find(({ path }) => path === lines.path);
    // Code that is still the same is no suggestion.
    const words = { text: text.trim(), suggestion: file && codeAt(file, lines) === suggestion ? undefined : suggestion };
    if (kind === "edit" && !draft) {
      setSaving(key);
      try {
        await onUpdate({ type: "edit", commentId: id, ...words });
      } catch {
        setNotice({ text: "This could not be saved. Your words are still here. Try again.", error: true });
        return false;
      } finally {
        setSaving(undefined);
      }
      const given = own.find((one) => one.id === id) ?? givenThreads.flatMap(({ comments }) => comments).find((comment) => comment.id === id);
      setAhead((old) => ({ ...old, [`edit ${id}`]: { was: given && stamp(given), now: words } }));
      setNotice({ text: "Saved." });
    } else if (draft) setOwn(own.map((one) => (one === draft ? { ...one, ...words } : one)));
    else {
      const [commentId, threadId] = [newId(), kind === "reply" ? id : newId()];
      setOwn([...own, { id: commentId, threadId, place, ...words }]);
      setNotice({ text: `Added to your review. Nobody sees it before you send ${drafts.length ? `the ${drafts.length + 1} comments` : "it"}.` });
    }
    setWriting((old) => without(old, key));
    return true;
  }

  function remove(id: string) {
    const at = own.findIndex((one) => one.id === id);
    const gone = own[at];
    setOwn(own.filter((one) => one !== gone));
    setNotice({ text: "Your draft is deleted.", undo: () => setOwn((now) => [...now.slice(0, at), gone, ...now.slice(at)]) });
  }

  async function send(wanted: Verdict) {
    setSending(true);
    try {
      await onSend({ verdict: wanted, summary: summary.trim(), comments: drafts.map(({ id, threadId, text, suggestion, place }) => ({ id, threadId, text, suggestion, place })) });
      setOwn((now) => now.map((one) => (drafts.includes(one) ? { ...one, sent: true } : one)));
      setSummary("");
      setVerdict(wanted);
      const what = { comment: "Your review is sent", approve: "You approved this change", changes: "You asked for changes" }[wanted];
      setNotice({ text: `${what}${drafts.length ? `, with ${count(drafts.length, "comment")}` : ""}.` });
      return true;
    } catch {
      return false;
    } finally {
      setSending(false);
    }
  }

  return {
    files, threads, drafts, writing, saving, summary, sending, verdict, notice, viewer,
    isNew: ({ id }: ReviewThread) => own.some(({ threadId, place }) => place && threadId === id),
    editsOf, view, resolve, apply, write, isWritten, type, cancel, add, remove, send, setSummary,
    clearNotice: () => setNotice(undefined),
    undo() {
      setNotice(undefined);
      notice?.undo?.();
    },
  };
}

export type Review = ReturnType<typeof useReview>;
