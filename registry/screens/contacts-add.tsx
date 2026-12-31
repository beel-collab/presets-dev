"use client";

import { type FormEvent, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { checkEmail } from "@/components/presets/contacts-person";
import { type Contact, getSameReason } from "@/components/presets/contacts-state";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/presets/dialog";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

export type NewContact = Pick<Contact, "name" | "company" | "email" | "phone">;

interface ContactsAddProps {
  open: boolean;
  /** What people already typed in the search. */
  startName: string;
  contacts: Contact[];
  onAdd: (contact: NewContact) => void;
  /** They are here already: go there instead. */
  onShow: (contact: Contact) => void;
  onClose: () => void;
  focusAfter: () => HTMLElement | null;
}

/** Adds somebody. While people type, it says when that person is here already. */
export function ContactsAdd({ open, onClose, focusAfter, ...form }: ContactsAddProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent finalFocus={() => focusAfter() ?? true}>
        <DialogHeader>
          <DialogTitle>New customer</DialogTitle>
        </DialogHeader>
        <AddForm {...form} />
      </DialogContent>
    </Dialog>
  );
}

function AddForm({ startName, contacts, onAdd, onShow }: Pick<ContactsAddProps, "startName" | "contacts" | "onAdd" | "onShow">) {
  const [draft, setDraft] = useState<NewContact>({ name: startName, company: "", email: "", phone: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const name = useRef<HTMLInputElement>(null);
  const same = contacts.find((contact) => getSameReason(draft, contact));

  function submit(event: FormEvent) {
    event.preventDefault();
    const problem = checkEmail(draft.email.trim());
    const wrong: Record<string, string> = { ...(!draft.name.trim() && { name: "Write at least a first name." }), ...(problem && { email: problem }) };
    setErrors(wrong);
    if (!Object.keys(wrong).length) onAdd({ name: draft.name.trim(), company: draft.company.trim(), email: draft.email.trim(), phone: draft.phone.trim() });
  }

  const input = (key: keyof NewContact, label: string, props: Partial<React.ComponentProps<typeof Input>> = {}) => (
    <Field name={key}>
      <FieldLabel>{label}</FieldLabel>
      <Input
        value={draft[key]}
        onValueChange={(value) => {
          setDraft({ ...draft, [key]: value });
          setErrors((all) => ({ ...all, [key]: "" }));
        }}
        autoComplete="off"
        {...props}
      />
      <FieldError />
    </Field>
  );

  return (
    <Form errors={errors} onSubmit={submit} noValidate className="flex flex-col gap-5">
      {input("name", "Name", { ref: name, autoFocus: true })}
      {input("company", "Company")}
      {input("email", "Email", { inputMode: "email" })}
      {input("phone", "Phone", { type: "tel" })}
      <div role="status" className="contents">
        {same && (
          <div className="flex items-center gap-3 rounded-md border p-3 text-sm">
            <Avatar name={same.name} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{same.name} is here already</p>
              <p className="truncate text-xs text-muted-foreground">With {getSameReason(draft, same)}</p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => onShow(same)}>
              Open
            </Button>
          </div>
        )}
      </div>
      <DialogFooter>
        <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
        <Button type="submit">{same ? "Add anyway" : "Add"}</Button>
      </DialogFooter>
    </Form>
  );
}
