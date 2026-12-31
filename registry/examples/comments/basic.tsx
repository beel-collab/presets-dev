"use client";

import { Avatar } from "@/components/presets/avatar";
import { Comments } from "@/components/presets/comments";
import type { MentionLists } from "@/components/presets/mention-input";
import { comments, lastVisit, me, now, people } from "./sample";

const lists: MentionLists = { "@": { label: "People", items: people, icon: ({ name }) => <Avatar name={name} size="sm" /> } };

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 600));

export default function CommentsBasic() {
  return <Comments comments={comments} me={me} lists={lists} onSave={save} lastVisit={lastVisit} now={now} timeZone="UTC" />;
}
