"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/presets/popover";

export default function PopoverForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Spring launch");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="secondary" />}>Rename {name}</PopoverTrigger>
      <PopoverContent align="start">
        <PopoverTitle>Rename project</PopoverTitle>
        <form
          className="mt-3 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setName(String(new FormData(event.currentTarget).get("name")).trim() || name);
            setOpen(false);
          }}
        >
          <Field name="name">
            <FieldLabel>Name</FieldLabel>
            <Input defaultValue={name} required />
          </Field>
          <Button type="submit" size="sm" className="justify-self-end">
            Save name
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
