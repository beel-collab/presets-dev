"use client";

import { useState } from "react";
import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { InputGroup, InputGroupSelect } from "@/components/presets/input-group";
import { RepeatFields } from "@/components/presets/repeat-fields";

const steps = [
  { id: "first", name: "First person on call", amount: "5", unit: "min" },
  { id: "second", name: "Second person on call", amount: "10", unit: "min" },
  { id: "lead", name: "Owen Adams, platform lead", amount: "15", unit: "min" },
  { id: "team", name: "Everyone on the platform team", amount: "1", unit: "h" },
];

export default function RepeatFieldsBasic() {
  const [rows, setRows] = useState(steps);

  return (
    <RepeatFields
      className="max-w-xl"
      label="Who gets the alert"
      hint="In this order, until someone answers."
      rowLabel="Step"
      rows={rows}
      onRowsChange={setRows}
      newRow={() => ({ id: crypto.randomUUID(), name: "", amount: "", unit: "min" })}
      getName={(row) => row.name}
      columns={[{ label: "Who" }, { label: "Wait for an answer", width: "11rem" }]}
      sortable
      empty="Nobody gets the alert yet."
    >
      {(row, change) => (
        <>
          <Field>
            <FieldLabel>Who</FieldLabel>
            <Input value={row.name} onValueChange={(name) => change({ name })} autoComplete="off" />
          </Field>
          <Field>
            <FieldLabel>Wait for an answer</FieldLabel>
            <InputGroup>
              <Input value={row.amount} onValueChange={(amount) => change({ amount })} inputMode="decimal" autoComplete="off" />
              <InputGroupSelect label="Unit" className="w-19" items={["sec", "min", "h"]} value={row.unit} onValueChange={(unit) => change({ unit })} />
            </InputGroup>
          </Field>
        </>
      )}
    </RepeatFields>
  );
}
