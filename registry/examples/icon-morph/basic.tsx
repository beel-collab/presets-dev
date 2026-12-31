"use client";

import { useEffect, useState } from "react";
import { IconMorph, type IconMorphProps } from "@/components/presets/icon-morph";

const icons: { icon: IconMorphProps["icon"]; names: [string, string] }[] = [
  { icon: "menu", names: ["Menu", "Close"] },
  { icon: "play", names: ["Play", "Pause"] },
  { icon: "volume", names: ["Sound on", "Sound off"] },
  { icon: "sun", names: ["Light", "Dark"] },
  { icon: "bell", names: ["Alerts on", "Alerts off"] },
  { icon: "plus", names: ["Add", "Remove"] },
  { icon: "chevron", names: ["Show more", "Show less"] },
  { icon: "eye", names: ["Visible", "Hidden"] },
  { icon: "lock", names: ["Locked", "Open"] },
  { icon: "copy", names: ["Copy", "Copied"] },
];

export default function IconMorphBasic() {
  const [active, setActive] = useState<string[]>([]);
  const flip = (icon: string) => setActive((now) => (now.includes(icon) ? now.filter((one) => one !== icon) : [...now, icon]));

  // Shows every change once, one after the other.
  useEffect(() => {
    const timers = icons.map(({ icon }, index) => setTimeout(() => flip(icon), 900 + index * 160));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="grid w-full max-w-2xl grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-5">
      {icons.map(({ icon, names }) => {
        const on = active.includes(icon);
        return (
          <button
            key={icon}
            type="button"
            onClick={() => flip(icon)}
            className="flex cursor-pointer flex-col items-center gap-3.5 bg-card px-2 py-6 text-sm font-medium outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none"
          >
            <IconMorph icon={icon} active={on} className="size-8" strokeWidth={1.75} />
            {names[on ? 1 : 0]}
          </button>
        );
      })}
    </div>
  );
}
