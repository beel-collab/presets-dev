import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { Textarea } from "@/components/presets/textarea";

export default function TextareaBasic() {
  return (
    <Field className="max-w-sm">
      <FieldLabel>Feedback</FieldLabel>
      <Textarea name="feedback" defaultValue="The new board view is great. I would love to drag cards between projects too." />
      <FieldDescription>Tell us what worked and what didn’t.</FieldDescription>
    </Field>
  );
}
