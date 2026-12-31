"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/presets/drawer";
import { Field, FieldLabel } from "@/components/presets/field";
import { Switch } from "@/components/presets/switch";

export default function DrawerBeside() {
  const [dense, setDense] = useState(false);
  const [notes, setNotes] = useState(true);

  return (
    <div className="w-full max-w-lg space-y-4 text-sm">
      <Drawer modal={false} side="left">
        <DrawerTrigger render={<Button variant="secondary" size="sm" />}>Display options</DrawerTrigger>
        <DrawerContent className="sm:top-auto sm:w-72">
          <DrawerHeader>
            <DrawerTitle>Display options</DrawerTitle>
          </DrawerHeader>
          <DrawerBody className="space-y-4">
            <Field className="flex-row items-center justify-between">
              <FieldLabel>Small rows</FieldLabel>
              <Switch checked={dense} onCheckedChange={setDense} />
            </Field>
            <Field className="flex-row items-center justify-between">
              <FieldLabel>Show notes</FieldLabel>
              <Switch checked={notes} onCheckedChange={setNotes} />
            </Field>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
      <ul className="divide-y rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
        {["Write the launch post", "Check the invoices", "Update the docs"].map((task) => (
          <li key={task} className={dense ? "px-4 py-2" : "px-4 py-3.5"}>
            {task}
            {notes && <p className="text-muted-foreground">Due on Friday</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
