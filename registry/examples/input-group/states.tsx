import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { InputGroup, InputGroupSelect, InputGroupText } from "@/components/presets/input-group";

const plans = [
  { value: "view", label: "Can view" },
  { value: "comment", label: "Can comment", description: "Reads and leaves notes." },
  { value: "edit", label: "Can edit", description: "Changes everything, but cannot delete the project." },
];

export default function InputGroupStates() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field name="invite">
        <FieldLabel>Invite</FieldLabel>
        <InputGroup>
          <Input type="email" autoComplete="off" placeholder="name@example.com" />
          <InputGroupSelect label="Access" name="access" items={plans} defaultValue="comment" />
        </InputGroup>
      </Field>
      <Field name="site" invalid>
        <FieldLabel>Website</FieldLabel>
        <InputGroup>
          <InputGroupText id="site-start">https://</InputGroupText>
          <Input aria-describedby="site-start" defaultValue="lumen labs.example" autoComplete="off" />
        </InputGroup>
        <FieldError match>An address cannot have a space in it.</FieldError>
      </Field>
      <Field name="limit" disabled>
        <FieldLabel>Size of a file</FieldLabel>
        <InputGroup>
          <Input defaultValue="25" inputMode="numeric" />
          <InputGroupSelect label="Unit of size" items={["MB", "GB"]} />
        </InputGroup>
        <FieldDescription>Only an owner can change this.</FieldDescription>
      </Field>
    </div>
  );
}
