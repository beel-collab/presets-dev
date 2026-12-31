"use client";

import { useState } from "react";
import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { RepeatFields } from "@/components/presets/repeat-fields";

export default function RepeatFieldsEmpty() {
  const [links, setLinks] = useState<{ id: string; url: string }[]>([]);

  return (
    <RepeatFields
      className="max-w-sm"
      label="Links on your profile"
      rowLabel="Link"
      rows={links}
      onRowsChange={setLinks}
      newRow={() => ({ id: crypto.randomUUID(), url: "" })}
      getName={(link) => link.url}
      columns={[{ label: "Address" }]}
      max={4}
      empty="Add your website, your GitHub page or anything else you make."
    >
      {(link, change) => (
        <Field>
          <FieldLabel>Address</FieldLabel>
          <Input type="url" placeholder="https://" value={link.url} onValueChange={(url) => change({ url })} autoComplete="off" />
        </Field>
      )}
    </RepeatFields>
  );
}
