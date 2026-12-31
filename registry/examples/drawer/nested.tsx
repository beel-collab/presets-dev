"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/presets/drawer";
import { Field, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { Textarea } from "@/components/presets/textarea";

export default function DrawerNested() {
  const [people, setPeople] = useState([
    { name: "Lena Hoff", email: "lena@presets.example" },
    { name: "Owen Adams", email: "owen@presets.example" },
  ]);
  const [inviting, setInviting] = useState(false);

  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary" />}>Manage team</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Team</DrawerTitle>
          <DrawerDescription>People who can open this project.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <ul className="divide-y border-y text-sm">
            {people.map(({ name, email }) => (
              <li key={email} className="flex items-center gap-3 py-3">
                <Avatar name={name} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate font-medium">{name}</p>
                  <p className="truncate text-muted-foreground">{email}</p>
                </div>
              </li>
            ))}
          </ul>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="ghost" />}>Done</DrawerClose>
          <Drawer open={inviting} onOpenChange={setInviting}>
            <DrawerTrigger render={<Button />}>Invite someone</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Invite someone</DrawerTitle>
                <DrawerDescription>They get an email with a link.</DrawerDescription>
              </DrawerHeader>
              <Form
                className="flex min-h-0 flex-1 flex-col"
                onSubmit={(event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  // Replace this with your server.
                  setPeople([...people, { name: String(data.get("name")), email: String(data.get("email")) }]);
                  setInviting(false);
                }}
              >
                <DrawerBody className="space-y-5 pt-1">
                  <Field name="name">
                    <FieldLabel>Name</FieldLabel>
                    <Input required autoComplete="off" />
                  </Field>
                  <Field name="email">
                    <FieldLabel>Email</FieldLabel>
                    <Input type="email" required autoComplete="off" />
                  </Field>
                  <Field name="note">
                    <FieldLabel>Note (optional)</FieldLabel>
                    <Textarea />
                  </Field>
                </DrawerBody>
                <DrawerFooter>
                  <DrawerClose render={<Button variant="ghost" />}>Cancel</DrawerClose>
                  <Button type="submit">Send invite</Button>
                </DrawerFooter>
              </Form>
            </DrawerContent>
          </Drawer>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
