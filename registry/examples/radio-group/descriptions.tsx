import { Field, FieldDescription, FieldItem, FieldLabel } from "@/components/presets/field";
import { Radio, RadioGroup, RadioGroupLabel } from "@/components/presets/radio-group";

const options = [
  { value: "private", label: "Private", description: "Only people you invite can see it." },
  { value: "team", label: "Team", description: "Everyone on your team can see it." },
  { value: "public", label: "Public", description: "Anyone with the link can see it." },
];

export default function RadioGroupDescriptions() {
  return (
    <Field name="access" className="max-w-xs">
      <RadioGroup defaultValue="team" className="gap-4">
        <RadioGroupLabel>Who can see this project</RadioGroupLabel>
        {options.map((option) => (
          <FieldItem key={option.value}>
            <Radio value={option.value} />
            <div className="flex flex-col gap-1.5">
              <FieldLabel>{option.label}</FieldLabel>
              <FieldDescription>{option.description}</FieldDescription>
            </div>
          </FieldItem>
        ))}
      </RadioGroup>
    </Field>
  );
}
