"use client";

import { EnvVariables, type Variable } from "@/components/presets/env-variables";
import type { Environment, Values } from "@/components/presets/env-variables-editor";

// Sample content: the environments and variables of an app. Every value is made up.
const sampleEnvironments: Environment[] = [
  { id: "development", name: "Development" },
  { id: "preview", name: "Preview" },
  { id: "production", name: "Production", live: true },
];

const everywhere = (value: string): Values => ({ development: value, preview: value, production: value });
const sampleVariables: Variable[] = [
  { name: "APP_URL", values: { development: "http://localhost:3000", preview: "https://preview.presets.example", production: "https://presets.example" } },
  { name: "BOOKING_LIMIT", values: everywhere("40") },
  { name: "DATABASE_URL", values: { development: "postgres://demo@localhost/shop", preview: "postgres://demo@preview.example/shop", production: "postgres://demo@db.example/shop" } },
  { name: "MAIL_HOST", values: { development: "localhost", production: "mail.example" } },
  { name: "MAIL_SENDER", values: everywhere("Presets <hello@presets.example>") },
  { name: "MAPS_KEY", values: { development: "demo-not-a-real-key", preview: "demo-not-a-real-key" } },
  { name: "SESSION_SECRET", values: { development: "demo-one", preview: "demo-two", production: "demo-three" } },
];

// Stands in for your server. A real one saves all changes or none.
const save = () => new Promise((resolve) => setTimeout(resolve, 900));

export default function EnvVariablesBasic() {
  return <EnvVariables variables={sampleVariables} environments={sampleEnvironments} onSave={save} />;
}
