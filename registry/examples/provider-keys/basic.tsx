"use client";

import { ProviderKeys } from "@/components/presets/provider-keys";
import { keys, providers, removeKey, saveKey, testKey } from "./sample";

export default function ProviderKeysBasic() {
  return <ProviderKeys providers={providers} keys={keys} onSave={saveKey} onTest={testKey} onRemove={removeKey} />;
}
