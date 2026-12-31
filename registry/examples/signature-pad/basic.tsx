"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { SignaturePad } from "@/components/presets/signature-pad";
import { savedSignature } from "./sample";

const terms = [
  ["Plan", "Team, 24 seats"],
  ["Price", "$9,216 a year"],
  ["Runs", "January 1 to December 31, 2027"],
];

export default function SignaturePadBasic() {
  const [signed, setSigned] = useState(false);

  return (
    <Card className="w-full max-w-lg gap-5 p-4 sm:p-5">
      <div>
        <h3 className="text-lg font-semibold">Agreement for one year</h3>
        <dl className="mt-3 divide-y text-sm">
          {terms.map(([name, value]) => (
            <div key={name} className="flex justify-between gap-4 py-2">
              <dt className="text-muted-foreground">{name}</dt>
              <dd className="text-end font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Form
        className="flex flex-col gap-4"
        // Replace with a call to your server. The value of signature is an SVG.
        onFormSubmit={() => setSigned(true)}
      >
        <Field name="signature">
          <FieldLabel>Your signature</FieldLabel>
          <SignaturePad required replay fileName="signature-lena-hoff" defaultValue={savedSignature} onValueChange={() => setSigned(false)} />
          <FieldError match="valueMissing">Sign, or type your name.</FieldError>
        </Field>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button type="submit">Sign agreement</Button>
          <p role="status" className="text-sm text-muted-foreground">
            {signed ? "Signed. We sent a copy to lena@presets.example." : "Signing as Lena Hoff, owner"}
          </p>
        </div>
      </Form>
    </Card>
  );
}
