import { Carousel } from "@/components/presets/carousel";
import { cn } from "@/lib/utils";

const tints = ["bg-blue-soft", "bg-green-soft", "bg-yellow-soft", "bg-purple-soft", "bg-pink-soft", "bg-teal-soft"];

const templates = [
  ["Project plan", "Goals, people and dates"],
  ["Meeting notes", "What was said and who does what"],
  ["Budget", "Planned and spent, month by month"],
  ["Interview guide", "Questions and room for answers"],
  ["Release notes", "What changed and why"],
  ["Weekly summary", "Done, next and stuck"],
  ["Bug report", "What happened and how to repeat it"],
  ["Hiring plan", "Open roles and candidates"],
  ["Customer story", "The problem, the change, the result"],
  ["Checklist", "One thing after the other"],
  ["Incident report", "What broke, why, and what is next"],
  ["Launch plan", "Tasks, owners and dates"],
];

export default function CarouselCards() {
  return (
    <Carousel label="Templates" slideClassName="w-48" className="max-w-3xl">
      {templates.map(([name, about], index) => (
        <a
          key={name}
          href={`#${name.toLowerCase().replaceAll(" ", "-")}`}
          className="flex h-36 flex-col rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4 text-sm text-card-foreground -outline-offset-2 outline-ring transition-colors hover:bg-accent focus-visible:outline-2"
        >
          <span aria-hidden="true" className={cn("mb-3 h-2 w-10 rounded-full", tints[index % tints.length])} />
          <span className="font-semibold">{name}</span>
          <span className="mt-1 text-xs text-pretty text-muted-foreground">{about}</span>
        </a>
      ))}
    </Carousel>
  );
}
