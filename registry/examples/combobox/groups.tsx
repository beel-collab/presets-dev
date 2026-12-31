"use client";

import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
} from "@/components/presets/combobox";

const regions = [
  { name: "Americas", items: ["Chicago", "Lima", "Toronto"] },
  { name: "Asia", items: ["Mumbai", "Seoul", "Tokyo"] },
  { name: "Europe", items: ["Lisbon", "Oslo", "Vienna"] },
];

export default function ComboboxGroups() {
  return (
    <Combobox items={regions} defaultValue="Lisbon">
      <ComboboxInput aria-label="City" className="max-w-xs" />
      <ComboboxContent empty="No city by that name.">
        {(region: (typeof regions)[number]) => (
          <ComboboxGroup key={region.name} items={region.items}>
            <ComboboxGroupLabel>{region.name}</ComboboxGroupLabel>
            <ComboboxCollection>
              {(city: string) => (
                <ComboboxItem key={city} value={city}>
                  {city}
                </ComboboxItem>
              )}
            </ComboboxCollection>
          </ComboboxGroup>
        )}
      </ComboboxContent>
    </Combobox>
  );
}
