import { Avatar } from "@/components/presets/avatar";
import { ExpandableText } from "@/components/presets/expandable-text";

// Sample content. Replace it with your own.
const reviews = [
  {
    name: "Paige Nash",
    date: "12 December",
    text: [
      "We moved our whole team to this desk in April. The top is one solid piece of wood, and after eight months of laptops and keys it still looks new.",
      "Putting it together took two people about forty minutes. The holes all lined up, and every screw was in its own small bag with a number on it. The one thing I would change is the cable tray. It is a little too short for two screens and a lamp, so we added a second one.",
      "Going from sitting to standing is quiet enough that nobody looks up during a call. If you work with others in one room, that alone is worth it.",
    ],
  },
  { name: "Noah Lindqvist", date: "3 December", text: ["Solid, quiet and easy to put together. I would buy it again."] },
];

export default function ExpandableTextReviews() {
  return (
    <ul className="w-full max-w-lg divide-y">
      {reviews.map(({ name, date, text }) => (
        <li key={name} className="flex gap-3 py-4 first:pt-0 last:pb-0">
          <Avatar name={name} aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-medium">{name}</span>
              <span className="text-muted-foreground">{date}</span>
            </p>
            <ExpandableText about={`the review by ${name}`} className="mt-1">
              <div className="space-y-3">
                {text.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </ExpandableText>
          </div>
        </li>
      ))}
    </ul>
  );
}
