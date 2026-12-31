"use client";

import { Button } from "@/components/presets/button";
import { Checkbox } from "@/components/presets/checkbox";
import { CopyButton } from "@/components/presets/copy-button";
import { Field, FieldError, FieldItem, FieldLabel, Form } from "@/components/presets/field";

interface RecoveryCodesProps {
  codes: string[];
  issuer: string;
  account: string;
  onSaved: () => void;
}

/** Shown once. People can only go on when they say that they saved the codes. */
export function RecoveryCodes({ codes, issuer, account, onSaved }: RecoveryCodesProps) {
  function download() {
    const text = `Recovery codes for ${issuer} (${account})\nEach code works once.\n\n${codes.join("\n")}\n`;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    link.download = `${issuer.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-recovery-codes.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <div className="border-t transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <div className="p-4 @lg:p-5">
        <ul aria-label="Recovery codes" className="grid grid-cols-2 gap-x-6 gap-y-2.5 rounded-lg bg-muted px-4 py-4 text-center font-mono text-xs leading-5 @lg:grid-cols-4">
          {codes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={download}>
            <svg viewBox="0 0 24 24" className="opacity-65" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 4v11m-4.500-4.500L12 15l4.500-4.500M5 20h14" />
            </svg>
            Download
          </Button>
          <CopyButton value={codes.join("\n")}>Copy all</CopyButton>
        </div>
      </div>
      <Form className="flex flex-col gap-4 border-t p-4 @lg:flex-row @lg:items-center @lg:px-5" onFormSubmit={onSaved}>
        <Field name="saved" className="flex-1">
          <FieldItem>
            <Checkbox required className="mt-0.5" />
            <FieldLabel className="leading-5 font-normal">I saved these codes in a safe place</FieldLabel>
          </FieldItem>
          <FieldError match="valueMissing">Save them first. We cannot show them again.</FieldError>
        </Field>
        <Button type="submit">Finish</Button>
      </Form>
    </div>
  );
}
