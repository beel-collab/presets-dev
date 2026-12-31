import { Avatar } from "@/components/presets/avatar";

const people = [
  { name: "Sam Ortiz", job: "Designer" },
  { name: "Lena Hoff", job: "Head of product" },
  { name: "Owen Adams", job: "Engineer" },
];

export default function AvatarWithName() {
  return (
    <ul className="grid gap-4 text-sm">
      {people.map(({ name, job }) => (
        <li key={name} className="flex items-center gap-3">
          {/* The name is written next to it, so screen readers can skip the avatar. */}
          <Avatar name={name} aria-hidden="true" />
          <div>
            <p className="font-medium">{name}</p>
            <p className="text-muted-foreground">{job}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
