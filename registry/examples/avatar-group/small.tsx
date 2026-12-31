import { AvatarGroup } from "@/components/presets/avatar-group";

const tasks = [
  { name: "Write the release notes", people: ["Lena Hoff"] },
  { name: "Test the new checkout on phones", people: ["Owen Adams", "Paige Nash", "Sam Ortiz"] },
  { name: "Plan the customer interviews", people: ["Mia Castell", "Jonas Weber", "Tyler Hart", "Elin Berg", "Lena Hoff", "Owen Adams"] },
];

export default function AvatarGroupSmall() {
  return (
    <ul className="w-full max-w-md divide-y border-y text-sm">
      {tasks.map(({ name, people }) => (
        <li key={name} className="flex h-11 items-center justify-between gap-4">
          <span className="truncate">{name}</span>
          <AvatarGroup label="Working on this" people={people.map((name) => ({ name }))} max={3} size="sm" />
        </li>
      ))}
    </ul>
  );
}
