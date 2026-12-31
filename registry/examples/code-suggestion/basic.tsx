"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { type CodeEdit, CodeSuggestion } from "@/components/presets/code-suggestion";

const code = `import { db } from "./db";
import { mail } from "./mail";

export async function sendInvite(email, team) {
  const key = Math.random().toString(36);
  await db.invites.insert({ email, team: team.id, key });
  mail.send(email, \`Join \${team.name}\`, inviteLink(key));
}

export function isOpen(invite) {
  return Date.now() - invite.sentAt < 7 * 86_400_000;
}`;

function change(old: string, text: string, note: string): CodeEdit {
  const from = code.indexOf(old);
  return { from, to: from + old.length, text, note };
}

const add = (after: string, text: string, note: string): CodeEdit => {
  const from = code.indexOf(after) + after.length;
  return { from, to: from, text, note };
};

const changes = [
  change("export async function sendInvite(email, team) {", "export async function sendInvite(email: string, team: Team) {", "With types, a wrong call shows up while you write."),
  change("Math.random().toString(36)", "crypto.randomUUID()", "People could guess a key from Math.random."),
  add("team: team.id, key", ", sentAt: Date.now()", "isOpen reads sentAt, but nothing saved it."),
  add("key });\n  ", "await ", "Without await, nobody sees when the mail fails."),
];

export default function CodeSuggestionBasic() {
  const [round, setRound] = useState(0);
  return (
    <div className="grid w-full max-w-3xl justify-items-center gap-4">
      <CodeSuggestion key={round} file="send-invite.ts" defaultValue={code} defaultSuggestion={changes} suggest={suggest} />
      <Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>
        Start again
      </Button>
    </div>
  );
}

// Stands in for your server. It has nothing to add after these changes.
async function suggest() {
  return null;
}
