import type { ReactNode } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/presets/field";

export interface QuestionProps {
  /** The name of the answer. */
  name: string;
  label: string;
  optional?: boolean;
  hint?: string;
  /** What to say when it is empty. */
  missing?: string;
  children: ReactNode;
}

/** One field with its label and messages. The review finds it by its name. */
export function Question({ name, label, optional, hint, missing, children }: QuestionProps) {
  return (
    <Field name={name} data-question={name}>
      <FieldLabel>
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </FieldLabel>
      {children}
      {hint && <FieldDescription>{hint}</FieldDescription>}
      <FieldError match="valueMissing">{missing}</FieldError>
      <FieldError match="typeMismatch">Enter a full email, like you@example.com.</FieldError>
      <FieldError match="customError" />
    </Field>
  );
}
