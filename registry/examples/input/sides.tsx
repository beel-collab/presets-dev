import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

export default function InputSides() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field name="phone">
        <FieldLabel>Phone</FieldLabel>
        <Input
          type="tel"
          autoComplete="tel"
          defaultValue="(415) 555-0134"
          start={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z" />
            </svg>
          }
        />
      </Field>
      <Field name="weight">
        <FieldLabel>Weight of the parcel</FieldLabel>
        <Input inputMode="decimal" autoComplete="off" defaultValue="2.4" end="kg" />
      </Field>
    </div>
  );
}
