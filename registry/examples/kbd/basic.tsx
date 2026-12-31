import { Kbd } from "@/components/presets/kbd";

const shortcuts = [
  { name: "Search", keys: "mod+k" },
  { name: "New task", keys: "c" },
  { name: "Assign to someone", keys: "a" },
  { name: "Copy link", keys: "mod+shift+l" },
  { name: "Go to inbox", keys: "g i" },
  { name: "Send", keys: "mod+enter" },
];

export default function KbdBasic() {
  return (
    <div className="w-full max-w-sm rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4 text-sm text-card-foreground">
      <h3 className="font-semibold">Shortcuts</h3>
      <p className="mt-1 text-muted-foreground pointer-coarse:hidden">Press a shortcut to see it light up.</p>
      <dl className="mt-4 -mb-1 grid">
        {shortcuts.map(({ name, keys }) => (
          <div key={keys} className="flex h-9 items-center justify-between gap-4">
            <dt>{name}</dt>
            <dd>
              <Kbd keys={keys} live />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
