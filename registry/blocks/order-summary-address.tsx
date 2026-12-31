"use client";

import type { RefObject } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

export interface OrderAddress {
  name: string;
  street: string;
  city: string;
  zip: string;
  /** It stays the same, because another country can mean another price for the delivery. */
  country: string;
}

export interface AddressFormProps {
  title: RefObject<HTMLHeadingElement | null>;
  address: OrderAddress;
  saving: boolean;
  failed: boolean;
  onSave: (address: OrderAddress) => void;
  onCancel: () => void;
}

const fields = [
  { name: "name", label: "Full name", missing: "Write who gets it.", auto: "shipping name" },
  { name: "street", label: "Street and number", missing: "Write the street and the number.", auto: "shipping street-address" },
  { name: "zip", label: "Postal code", missing: "Write the postal code.", auto: "shipping postal-code" },
  { name: "city", label: "City", missing: "Write the city.", auto: "shipping address-level2" },
] as const;

export function AddressForm({ title, address, saving, failed, onSave, onCancel }: AddressFormProps) {
  return (
    <Form<Record<(typeof fields)[number]["name"], string>>
      onFormSubmit={(values) => {
        const trimmed = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.trim()]));
        onSave({ ...address, ...trimmed });
      }}
      className="flex flex-col gap-4 rounded-lg bg-muted p-4"
    >
      <h4 ref={title} tabIndex={-1} className="font-semibold outline-none">
        Send it somewhere else
      </h4>
      <div inert={saving} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3">
        {fields.map(({ name, label, missing, auto }) => (
          <Field key={name} name={name} validate={(value) => (String(value ?? "").trim() ? null : missing)} className={name === "name" || name === "street" ? "col-span-2 gap-2" : "gap-2"}>
            <FieldLabel>{label}</FieldLabel>
            <Input defaultValue={address[name]} autoComplete={auto} />
            <FieldError />
          </Field>
        ))}
      </div>
      <p className="text-pretty text-muted-foreground">Only in {address.country}. The price stays the same.</p>
      {failed && (
        <p role="alert" className="text-pretty text-destructive">
          That did not work. We still send it to the old address. Try again.
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" loading={saving} className="grow">
          Save address
        </Button>
        <Button variant="secondary" disabled={saving} onClick={onCancel} className="grow bg-card hover:not-data-disabled:bg-card/60">
          Keep the old one
        </Button>
      </div>
    </Form>
  );
}
