"use client";

import { Field, FieldLabel } from "@/components/presets/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";

const choices = [
  {
    value: "me",
    label: "Only me",
    description: "Nobody else can open it.",
    icon: <Icon path="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" />,
  },
  {
    value: "team",
    label: "People at Presets",
    description: "Everyone with a Presets account can open it.",
    icon: <Icon path="M9 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20a6.5 6.5 0 0 1 13 0M16 5.3a3.5 3.5 0 0 1 0 6.4M18.5 14.5a6.5 6.5 0 0 1 3 5.5" />,
  },
  {
    value: "link",
    label: "Anyone with the link",
    description: "They do not need an account.",
    icon: <Icon path="M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.6l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3A4.5 4.5 0 0 0 11 19.4l1-1" />,
  },
];

export default function SelectBasic() {
  return (
    <Field name="access" className="max-w-sm">
      <FieldLabel>Who can open this page</FieldLabel>
      <Select items={choices} defaultValue="team">
        <SelectTrigger>
          <SelectValue>
            {(value: string) => {
              const choice = choices.find((item) => item.value === value);
              return (
                <span className="flex items-center gap-3">
                  <span className="text-muted-foreground">{choice?.icon}</span>
                  {choice?.label}
                </span>
              );
            }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {choices.map(({ value, label, icon, description }) => (
            <SelectItem key={value} value={value} icon={icon} description={description}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg className="size-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
