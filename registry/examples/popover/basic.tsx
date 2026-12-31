import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/presets/popover";

const people = [
  { name: "Lena Hoff", time: "2:10 PM" },
  { name: "Owen Adams", time: "1:45 PM" },
  { name: "Paige Nash", time: "Yesterday" },
];

export default function PopoverBasic() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Seen by 3</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Who has seen this</PopoverTitle>
        <PopoverDescription>Newest first.</PopoverDescription>
        <ul className="mt-3 space-y-2.5">
          {people.map(({ name, time }) => (
            <li key={name} className="flex items-center gap-2.5">
              <Avatar name={name} size="sm" aria-hidden="true" />
              <span className="flex-1 font-medium">{name}</span>
              <span className="text-xs text-muted-foreground">{time}</span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
