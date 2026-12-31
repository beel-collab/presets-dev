import { RatingDisplay } from "@/components/presets/rating";

const templates = [
  { name: "Online shop", score: 4.3, reviews: 218 },
  { name: "Team chat", score: 3.7, reviews: 64 },
  { name: "Landing page", score: 2.1, reviews: 9 },
];

export default function RatingDisplayExample() {
  return (
    <ul className="w-full max-w-sm divide-y rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      {templates.map((template) => (
        <li key={template.name} className="flex items-center gap-2 px-4 py-3.5 text-sm">
          <span className="min-w-0 flex-1 truncate font-medium">{template.name}</span>
          <RatingDisplay value={template.score} />
          <span aria-hidden="true" className="font-medium tabular-nums">
            {template.score}
          </span>
          <span className="w-8 text-right text-muted-foreground tabular-nums">
            {template.reviews}
            <span className="sr-only"> reviews</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
