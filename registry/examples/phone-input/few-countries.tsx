"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { PhoneInput } from "@/components/presets/phone-input";
import { phoneCountries } from "@/components/presets/phone-input-countries";

const countries = [
  ...phoneCountries.filter(({ code }) => ["AT", "CH", "DE"].includes(code)),
  { code: "LI", name: "Liechtenstein", dial: "423", formats: ["### ## ##"], digits: [7, 9] as [number, number] },
];

export default function PhoneInputFewCountries() {
  return (
    <Field name="phone" className="max-w-sm">
      <FieldLabel>Phone</FieldLabel>
      <PhoneInput countries={countries} defaultCountry="CH" />
      <FieldDescription>We deliver to four countries.</FieldDescription>
    </Field>
  );
}
