"use client";

import { SettingsSearch } from "@/components/presets/settings-search";
import { pages, values } from "./sample";

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 500));

export default function SettingsSearchBasic() {
  return <SettingsSearch pages={pages} values={values} onSave={save} />;
}
