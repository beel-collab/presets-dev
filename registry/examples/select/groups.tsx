import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/presets/select";

const groups = [
  { label: "Europe", items: [{ value: "lisbon", label: "Lisbon" }, { value: "berlin", label: "Berlin" }] },
  { label: "Asia", items: [{ value: "karachi", label: "Karachi" }, { value: "tokyo", label: "Tokyo" }] },
];

export default function SelectGroups() {
  return (
    <Select items={groups} defaultValue="lisbon">
      <SelectTrigger aria-label="City" className="max-w-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {groups.map((group) => (
          <SelectGroup key={group.label}>
            <SelectGroupLabel>{group.label}</SelectGroupLabel>
            {group.items.map((city) => (
              <SelectItem key={city.value} value={city.value}>
                {city.label}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}
