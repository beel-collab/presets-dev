"use client";

import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem } from "@/components/presets/combobox";
import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";

const cities = [
  { value: "Europe/Berlin", label: "Berlin", country: "Germany" },
  { value: "Africa/Cairo", label: "Cairo", country: "Egypt" },
  { value: "Europe/Lisbon", label: "Lisbon", country: "Portugal" },
  { value: "Europe/London", label: "London", country: "United Kingdom" },
  { value: "America/Mexico_City", label: "Mexico City", country: "Mexico" },
  { value: "Africa/Nairobi", label: "Nairobi", country: "Kenya" },
  { value: "Asia/Seoul", label: "Seoul", country: "South Korea" },
  { value: "America/Toronto", label: "Toronto", country: "Canada" },
];

export default function ComboboxBasic() {
  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <Field name="city">
        <FieldLabel>Where does your team work?</FieldLabel>
        <Combobox items={cities} defaultValue={cities[2]}>
          <ComboboxInput placeholder="Search cities" />
          <ComboboxContent>
            {(city: (typeof cities)[number]) => (
              <ComboboxItem key={city.value} value={city}>
                <span className="grid grid-cols-[7rem_auto] gap-2">
                  {city.label}
                  <span className="text-muted-foreground">{city.country}</span>
                </span>
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
        <FieldDescription>Meetings and reports follow the time of this city.</FieldDescription>
      </Field>
    </div>
  );
}
