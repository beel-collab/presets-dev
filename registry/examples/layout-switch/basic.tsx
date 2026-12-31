"use client";

import { LayoutSwitch } from "@/components/presets/layout-switch";
import { posters } from "./sample";

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 500));

export default function LayoutSwitchBasic() {
  return <LayoutSwitch posters={posters} onStageChange={save} hrefOf={({ id }) => `#poster/${id}`} />;
}
