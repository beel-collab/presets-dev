import { Avatar } from "@/components/presets/avatar";
import { photos } from "./photos";

const team = [
  { name: "Lena Hoff", src: photos.lena, status: "online", note: "Online" },
  { name: "Paige Nash", status: "busy", note: "In a meeting" },
  { name: "Owen Adams", src: photos.owen, status: "online", note: "Online" },
  { name: "Sam Ortiz", src: photos.sam, status: "away", note: "Back at 2 PM" },
  { name: "Jonas Weber", status: "offline", note: "Offline" },
] as const;

export default function AvatarBasic() {
  return (
    <ul className="flex flex-wrap justify-center gap-x-4 gap-y-8 text-center text-sm">
      {team.map(({ note, ...person }) => (
        <li key={person.name} className="flex w-28 flex-col items-center">
          {/* The name and the status are written below, so screen readers can skip the picture. */}
          <span aria-hidden="true" className="flex">
            <Avatar {...person} size="xl" />
          </span>
          <span className="mt-3 font-medium">{person.name}</span>
          <span className="text-muted-foreground">{note}</span>
        </li>
      ))}
    </ul>
  );
}
