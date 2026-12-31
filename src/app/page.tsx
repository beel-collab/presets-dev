import { PieceList } from "@/components/piece-list";
import { ThemeChoice } from "@/components/theme-choice";
import { blockGroups, componentGroups, type Item, screens } from "@/registry/docs";

const toGroup = (title: string, items: Item[]) => ({
  title,
  items: items.map((item) => ({ name: item.name, title: item.title, words: [item.title, item.description, ...item.keywords].join(" ").toLowerCase() })),
});
const groups = [
  ...componentGroups.map((group) => toGroup(`Components: ${group.title}`, group.items)),
  ...blockGroups.map((group) => toGroup(`Blocks: ${group.title}`, group.items)),
  toGroup("Screens", screens),
];

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">All pieces</h1>
        <ThemeChoice />
      </div>
      <PieceList groups={groups} />
    </main>
  );
}
