"use client";

import { useRef, useState } from "react";
import { AvatarUpload } from "@/components/presets/avatar-upload";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";

export default function AvatarUploadForm() {
  const tries = useRef(0);
  const [sent, setSent] = useState("");

  // Stands in for your server. This one fails the first time, to show what people see then. Replace it with your own upload.
  async function upload(file: File, { onProgress }: { onProgress: (share: number) => void }) {
    onProgress(0.6);
    await new Promise((resolve) => setTimeout(resolve, 900));
    tries.current += 1;
    if (tries.current === 1) throw new Error("The connection was lost.");
    return `/teams/${file.size}.jpg`;
  }

  return (
    <Form className="flex w-full max-w-sm flex-col gap-5" onFormSubmit={() => setSent("Team created.")}>
      <Field name="photo">
        <FieldLabel>Team photo</FieldLabel>
        <AvatarUpload required size={88} upload={upload} />
        <FieldError match="valueMissing">Add a photo of the team.</FieldError>
        {/* Says that a photo has to be saved first. */}
        <FieldError match="customError" />
      </Field>
      <Button type="submit" className="self-start">
        Create team
      </Button>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {sent}
      </p>
    </Form>
  );
}
