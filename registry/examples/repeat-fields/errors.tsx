"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { RepeatFields } from "@/components/presets/repeat-fields";

interface Person {
  id: string;
  name: string;
  email: string;
}

// Stands in for your server. It answers with the id of the row and the name of the field.
async function invite(people: Person[]): Promise<Record<string, string>> {
  await new Promise((done) => setTimeout(done, 700));
  const taken = people.filter(({ email }) => email === "owen@presets.example");
  return Object.fromEntries(taken.map(({ id }) => [`${id}.email`, "Owen is already in this team."]));
}

export default function RepeatFieldsErrors() {
  const [people, setPeople] = useState<Person[]>([
    { id: "a", name: "Mira Solberg", email: "mira@presets.example" },
    { id: "b", name: "Owen Adams", email: "owen@presets.example" },
    { id: "c", name: "Holly Shaw", email: "" },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function send() {
    setBusy(true);
    setMessage("");
    const problems = await invite(people);
    setBusy(false);
    setErrors(problems);
    if (Object.keys(problems).length === 0) setMessage(`${people.length} invitations are on their way.`);
  }

  return (
    <Form className="grid w-full max-w-xl gap-6" errors={errors} onFormSubmit={send}>
      <RepeatFields
        label="New people"
        rowLabel="Person"
        rows={people}
        onRowsChange={setPeople}
        newRow={() => ({ id: crypto.randomUUID(), name: "", email: "" })}
        getName={(person) => person.name}
        columns={[{ label: "Name" }, { label: "Email" }]}
        min={1}
        max={5}
      >
        {(person, change) => (
          <>
            {/* The id in the name keeps an error with its row, also after rows are added or removed. */}
            <Field name={`${person.id}.name`}>
              <FieldLabel>Name</FieldLabel>
              <Input value={person.name} onValueChange={(name) => change({ name })} required autoComplete="off" />
              <FieldError match="valueMissing">Type a name.</FieldError>
            </Field>
            <Field name={`${person.id}.email`}>
              <FieldLabel>Email</FieldLabel>
              <Input type="email" value={person.email} onValueChange={(email) => change({ email })} required autoComplete="off" />
              {/* Without match it shows the words of the server, or else those of the browser. */}
              <FieldError />
            </Field>
          </>
        )}
      </RepeatFields>
      <div className="flex flex-wrap items-center gap-4 border-t pt-4">
        <Button type="submit" loading={busy}>
          Send invitations
        </Button>
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      </div>
    </Form>
  );
}
