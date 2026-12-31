import type { KeyProvider, ProviderKey } from "@/components/presets/provider-keys";
import { AppLogo } from "@/registry/examples/logos/app-logo";

export const providers: KeyProvider[] = [
  { id: "openai", name: "OpenAI", about: "GPT, and pictures from words", prefix: "sk-proj-", keyPage: "#openai", icon: <AppLogo app="openai" /> },
  { id: "anthropic", name: "Anthropic", about: "Claude", prefix: "sk-ant-", keyPage: "#anthropic", icon: <AppLogo app="anthropic" /> },
  { id: "elevenlabs", name: "ElevenLabs", about: "Speech, and turning speech into text", prefix: "sk_", keyPage: "#elevenlabs", icon: <AppLogo app="elevenlabs" /> },
  { id: "huggingface", name: "Hugging Face", about: "Open models", prefix: "hf_", keyPage: "#huggingface", icon: <AppLogo app="hugging-face" /> },
];

// Made-up keys.
export const keys: Record<string, ProviderKey> = {
  openai: { end: "4f2a", state: "works", note: "Used 2 minutes ago", usedFor: "Support chat and Weekly report" },
  anthropic: { end: "9c1e", state: "refused", note: "Since Monday", problem: "This key was deleted in your Anthropic account. Make a new one there.", usedFor: "Order search" },
  elevenlabs: { end: "h7Qd", state: "works", note: "Used yesterday" },
};

const wait = () => new Promise((resolve) => setTimeout(resolve, 900));

// Stands in for your server. A real one tries the key at the service, and keeps it locked away.
export async function saveKey(provider: string, key: string): Promise<ProviderKey> {
  await wait();
  const { name, prefix = "" } = providers.find(({ id }) => id === provider)!;
  if (!key.startsWith(prefix) || key.length < 12) throw new Error(`${name} does not know this key. Copy all of it, and try again.`);
  return { end: key.slice(-4), state: "works", note: "Tested just now", usedFor: keys[provider]?.usedFor };
}
// Stands in for your server.
export async function testKey(provider: string): Promise<ProviderKey> {
  await wait();
  return keys[provider]?.state === "refused" ? { ...keys[provider], note: "Tested just now" } : { ...keys[provider], end: keys[provider]?.end ?? "demo", state: "works", note: "Tested just now" };
}
// Stands in for your server.
export const removeKey = wait;
