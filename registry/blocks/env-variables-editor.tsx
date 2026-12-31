"use client";

import { type ReactNode, useId, useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

export interface Environment {
  id: string;
  name: string;
  /** Customers use it. The review says when it changes. */
  live?: boolean;
}

/** The value for each environment id. Leave an id out when the variable is not set there. "" is a value too. */
export type Values = Record<string, string | undefined>;

interface ValueFieldsProps {
  name: string;
  environments: Environment[];
  values: Values;
  onChange: (values: Values) => void;
  /** More buttons, next to the one that shows the values. */
  children?: ReactNode;
}

/** One field for each environment. The text shows as dots until people ask to see it. */
export function ValueFields({ name, environments, values, onChange, children }: ValueFieldsProps) {
  const [shown, setShown] = useState(false);
  const id = useId();

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="grid w-full gap-3 @xl:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
        {environments.map((environment) => {
          const value = values[environment.id];
          return (
            <div key={environment.id} className="min-w-0">
              <label htmlFor={`${id}-${environment.id}`} className="mb-2 block text-xs font-medium">
                {environment.name}
                <span className="sr-only">, value of {name || "the new variable"}</span>
              </label>
              {/* A text area, because keys can have several lines. */}
              <Textarea
                id={`${id}-${environment.id}`}
                rows={1}
                value={value ?? ""}
                placeholder={value === "" ? "Empty" : "Not set"}
                onChange={(event) => onChange({ ...values, [environment.id]: event.target.value || undefined })}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                data-1p-ignore=""
                data-lpignore="true"
                className={cn("max-h-40 min-h-8 resize-none py-[0.3125rem] pointer-coarse:min-h-9 pointer-coarse:py-[0.4375rem] font-mono leading-5 break-all sm:text-xs sm:leading-5", !shown && "[-webkit-text-security:disc]")}
              />
            </div>
          );
        })}
      </div>
      <div className="-ml-3 flex flex-wrap items-center">
        <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setShown(!shown)}>
          {shown ? "Hide values" : "Show values"}
        </Button>
        {children}
      </div>
    </div>
  );
}

interface NewVariableProps {
  environments: Environment[];
  taken: string[];
  onAdd: (name: string, values: Values) => void;
  onCancel: () => void;
}

export function NewVariable({ environments, taken, onAdd, onCancel }: NewVariableProps) {
  const [name, setName] = useState("");
  const [values, setValues] = useState<Values>({});
  const [noValue, setNoValue] = useState(false);

  return (
    <Form
      className="flex flex-col gap-5 p-4 @lg:p-5"
      onKeyDown={(event) => event.key === "Escape" && onCancel()}
      onFormSubmit={() => {
        if (Object.values(values).some(Boolean)) onAdd(name.trim(), values);
        else setNoValue(true);
      }}
    >
      <Field
        name="name"
        className="@xl:max-w-80"
        validate={(value) => {
          const text = String(value ?? "").trim();
          if (!text) return "Enter a name.";
          if (!/^[A-Za-z_]\w*$/.test(text)) return "Use letters, numbers and _, and start with a letter.";
          return taken.includes(text) ? "This name is already in the list." : null;
        }}
      >
        <FieldLabel>Name</FieldLabel>
        {/* It opens because people asked for it, so they can start typing. */}
        <Input autoFocus value={name} onValueChange={setName} placeholder="MAIL_SENDER" autoComplete="off" autoCapitalize="characters" spellCheck={false} className="font-mono sm:text-xs" />
        <FieldError />
      </Field>
      <ValueFields
        name={name}
        environments={environments}
        values={values}
        onChange={(next) => {
          setValues(next);
          setNoValue(false);
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">Add</Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <p role="alert" className="text-sm text-destructive">
          {noValue && "Enter at least one value."}
        </p>
      </div>
    </Form>
  );
}
