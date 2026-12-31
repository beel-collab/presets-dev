"use client";

import { ProviderKeys } from "@/components/presets/provider-keys";
import { providers, removeKey, saveKey, testKey } from "./sample";

const noKeys = {};

export default function ProviderKeysFirst() {
  return (
    <ProviderKeys
      title="Connect an AI service"
      description="Bring a key from one of these. You can add more later."
      providers={providers.slice(0, 2)}
      keys={noKeys}
      onSave={saveKey}
      onTest={testKey}
      onRemove={removeKey}
    />
  );
}
