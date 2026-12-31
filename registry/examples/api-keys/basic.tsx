"use client";

import { ApiKeys } from "@/components/presets/api-keys";
import { AppLogo } from "@/registry/examples/logos/app-logo";
import type { KeyDraft } from "@/components/presets/api-keys-form";
import type { ApiKey } from "@/components/presets/api-keys-row";

// Sample content: one key for each app that uses the API.
const sampleKeys: ApiKey[] = [
  { id: "1", name: "GitHub Actions", icon: <AppLogo app="github" />, start: "presets_demo_", end: "K7QD", access: "full", limit: null, used: 41902, lastUsed: "3 minutes ago" },
  { id: "2", name: "Slack bot", icon: <AppLogo app="slack" />, start: "presets_demo_", end: "9XMA", access: "read", limit: 10000, used: 8210, lastUsed: "2 hours ago" },
  { id: "3", name: "Claude Code", icon: <AppLogo app="claude-code" />, start: "presets_demo_", end: "T2VE", access: "read", limit: 50000, used: 3617, lastUsed: "1 day ago", ends: "2027-03-31" },
  { id: "4", name: "n8n on the old server", icon: <AppLogo app="n8n" />, start: "presets_demo_", end: "R4HB", access: "full", limit: null, used: 0, lastUsed: "Aug 14, 2026" },
];

// Stands in for your server. A real one makes the key with a safe random generator, returns it once, and keeps only a hash of it.
async function createKey(draft: KeyDraft) {
  void draft;
  await new Promise((resolve) => setTimeout(resolve, 800));
  const end = Array.from({ length: 4 }, () => "ABCDEFGHJKMNPQRTUVWXYZ2346789"[Math.floor(Math.random() * 29)]).join("");
  return { id: `key-${Date.now()}`, secret: `presets_demo_this_is_not_a_real_key_${end}` };
}
const save = () => new Promise((resolve) => setTimeout(resolve, 700));

export default function ApiKeysBasic() {
  return <ApiKeys keys={sampleKeys} onCreate={createKey} onChange={save} onRevoke={save} />;
}
