export interface ReviewPerson {
  id: string;
  name: string;
  /** The address of a picture. */
  src?: string;
}

export interface ChangeRequest {
  id: string;
  title: string;
  /** What the change does and why, in a few sentences. */
  text?: string;
  author: ReviewPerson;
  /** The branch with the change, and the one it goes into. */
  branch: string;
  into: string;
  /** What others said before. */
  reviews?: { person: ReviewPerson; verdict: Verdict }[];
}

export interface ReviewFile {
  path: string;
  /** The text without the change. Leave it out for a new file. */
  before?: string;
  /** The text with the change. Leave it out for a deleted file. */
  after?: string;
  /** The old path of a file that was renamed or moved. */
  movedFrom?: string;
  viewed?: boolean;
}

/** Lines of one file. The numbers start at 1 and count in the text you passed as `before` or `after`. */
export interface ReviewPlace {
  path: string;
  side: "before" | "after";
  from: number;
  to: number;
}

export interface Words {
  /** Markdown. */
  text: string;
  /** Code for the lines of the thread. An empty text deletes them. */
  suggestion?: string;
}

export interface ReviewComment extends Words {
  id: string;
  author: ReviewPerson;
  /** The day, such as "2026-03-10". Leave it out for just now. */
  at?: string;
  /** The suggestion is in the code. It is put on top of `after`, so leave `after` as it was. */
  applied?: boolean;
  /** Only the viewer sees it, until the review is sent. */
  draft?: boolean;
}

export interface ReviewThread extends ReviewPlace {
  id: string;
  resolved?: boolean;
  comments: ReviewComment[];
}

export type Verdict = "comment" | "approve" | "changes";

export interface OutgoingReview {
  verdict: Verdict;
  summary: string;
  /** A new thread has a place and a threadId that is new. An answer only has the threadId. */
  comments: (Words & { id: string; threadId: string; place?: ReviewPlace })[];
}

/** Everything that is saved at once, and not with the review. */
export type ReviewUpdate =
  | { type: "view"; path: string; viewed: boolean }
  | { type: "resolve"; threadId: string; resolved: boolean }
  | ({ type: "edit"; commentId: string } & Words)
  /** `after` is the whole file as it is now. */
  | { type: "apply"; commentId: string; applied: boolean; path: string; after: string };

export const placeName = ({ from, to }: Pick<ReviewPlace, "from" | "to">) => (from === to ? `Line ${from}` : `Lines ${from} to ${to}`);
export const fileName = (path: string) => path.slice(path.lastIndexOf("/") + 1);
export const count = (number: number, word: string) => `${number} ${word}${number === 1 ? "" : "s"}`;

/** Threads that wait for an answer. Drafts do not count, because only the viewer sees them. */
export const openCount = (threads: ReviewThread[]) => threads.filter(({ resolved, comments }) => !resolved && comments.some(({ draft }) => !draft)).length;
