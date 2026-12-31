import { ScrollArea } from "@/components/presets/scroll-area";

const templates = [
  { title: "Launch plan", text: "Dates, owners and what is left", picture: "🚀", tint: "bg-blue-soft" },
  { title: "Weekly notes", text: "What we did and what is next", picture: "📝", tint: "bg-yellow-soft" },
  { title: "Research", text: "Questions, answers and quotes", picture: "🔎", tint: "bg-purple-soft" },
  { title: "Decision", text: "The choice, and why we made it", picture: "🧭", tint: "bg-green-soft" },
  { title: "Retrospective", text: "What to keep and what to change", picture: "🌱", tint: "bg-pink-soft" },
];

export default function ScrollAreaSideways() {
  return (
    <ScrollArea orientation="horizontal" label="Templates" className="w-full max-w-xl">
      <ul className="flex w-max gap-3 pb-4">
        {templates.map(({ title, text, picture, tint }) => (
          <li key={title} className="w-44 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4 text-sm">
            <span aria-hidden="true" className={`mb-3 grid size-10 place-items-center rounded-lg text-xl ${tint}`}>
              {picture}
            </span>
            <p className="font-semibold">{title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
