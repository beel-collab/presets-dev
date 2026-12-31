"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { CodeField } from "@/components/presets/code-field";
import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";

export default function CodeFieldBasic() {
  const [code, setCode] = useState("428");
  const [sent, setSent] = useState(false);

  const boxes = useRef<HTMLDivElement>(null);

  // Stands in for your server.
  function sendNew() {
    setCode("");
    setSent(true);
    boxes.current?.querySelector("input")?.focus();
  }

  return (
    <div className="w-full max-w-sm">
      <Field name="code">
        <FieldLabel>Enter your code</FieldLabel>
        <CodeField ref={boxes} value={code} onValueChange={setCode} />
        <FieldDescription>We sent 6 numbers to lena@presets.example.</FieldDescription>
      </Field>
      <p className="mt-6 flex items-center gap-1.5 text-sm text-muted-foreground">
        <span role="status">{sent ? "We sent a new code." : "No email?"}</span>
        {!sent && (
          <Button variant="link" className="h-6 px-0 text-foreground underline" onClick={sendNew}>
            Send a new code
          </Button>
        )}
      </p>
    </div>
  );
}
