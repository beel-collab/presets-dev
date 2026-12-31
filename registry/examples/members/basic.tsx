"use client";

import { Members } from "@/components/presets/members";
import { AppLogo } from "@/registry/examples/logos/app-logo";
import type { Member } from "@/components/presets/members-row";

// Sample content: a software team that works with AI agents.
const people: Member[] = [
  { id: "1", name: "Lena Hoff", email: "lena@presets.example", role: "Owner", since: "2024-03-04", you: true },
  { id: "2", name: "Owen Adams", email: "owen@presets.example", role: "Admin", since: "2024-05-21" },
  { id: "3", name: "Paige Nash", email: "paige@presets.example", role: "Member", since: "2025-01-13" },
  { id: "4", name: "Sam Ortiz", email: "sam@presets.example", role: "Member", since: "2025-09-02" },
  { id: "5", name: "Claude Code", email: "", role: "Member", since: "2025-10-08", agent: { icon: <AppLogo app="claude-code" />, about: "Fixes bugs and opens pull requests" } },
  { id: "6", name: "Cursor", email: "", role: "Member", since: "2026-02-17", agent: { icon: <AppLogo app="cursor" />, about: "Works on issues from Linear" } },
  { id: "7", name: "GitHub Copilot", email: "", role: "Guest", since: "2026-06-30", agent: { icon: <AppLogo app="github-copilot" />, about: "Reviews every pull request" } },
  { id: "8", email: "mira.solberg@presets.example", role: "Member", since: "2026-12-19" },
];

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 700));

export default function MembersBasic() {
  return <Members people={people} onChange={save} />;
}
