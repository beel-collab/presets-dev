import { CopyButton } from "@/components/presets/copy-button";
import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { InputGroup, InputGroupSelect, InputGroupText } from "@/components/presets/input-group";

export default function InputGroupBasic() {
  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2">
      <Field name="address" className="sm:col-span-2">
        <FieldLabel>Page address</FieldLabel>
        <InputGroup>
          <InputGroupText id="address-start">docs.presets.example/</InputGroupText>
          <Input aria-describedby="address-start" defaultValue="api-keys" autoComplete="off" spellCheck={false} />
        </InputGroup>
        <FieldDescription>Old links keep working when you change it.</FieldDescription>
      </Field>
      <Field name="logs">
        <FieldLabel>Keep logs for</FieldLabel>
        <InputGroup>
          <Input inputMode="numeric" autoComplete="off" defaultValue="30" />
          <InputGroupSelect label="Unit of time" name="logsUnit" items={["days", "weeks"]} />
        </InputGroup>
      </Field>
      <div className="grid content-start gap-2">
        <span id="next-version" className="text-sm leading-none font-medium">
          Next version
        </span>
        <InputGroup aria-labelledby="next-version">
          <Input aria-label="First number" inputMode="numeric" autoComplete="off" defaultValue="4" className="text-center" />
          <Input aria-label="Second number" inputMode="numeric" autoComplete="off" defaultValue="2" className="text-center" />
          <Input aria-label="Third number" inputMode="numeric" autoComplete="off" defaultValue="0" className="text-center" />
          <InputGroupText>beta</InputGroupText>
        </InputGroup>
      </div>
      <Field name="preview" className="sm:col-span-2">
        <FieldLabel>Preview link</FieldLabel>
        <InputGroup>
          <Input readOnly value="preview.presets.example/8f2k" />
          <CopyButton variant="ghost" value="preview.presets.example/8f2k">
            Copy
          </CopyButton>
        </InputGroup>
      </Field>
    </div>
  );
}
