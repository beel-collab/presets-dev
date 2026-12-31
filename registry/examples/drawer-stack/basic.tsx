"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { DrawerStack, DrawerStackLink, useDrawerStack } from "@/components/presets/drawer-stack";
import { Radio, RadioGroup } from "@/components/presets/radio-group";
import { Switch } from "@/components/presets/switch";
import { cover } from "./photo";

const roles = [
  { id: "Can edit", text: "Change pages, files and dates" },
  { id: "Can comment", text: "Read everything and ask questions" },
  { id: "Can view", text: "Only read" },
];

const dates = [
  ["Design ready", "April 12"],
  ["All pages written", "April 28"],
  ["Tests", "April 29 to May 3"],
  ["Goes live", "May 4"],
];
const files = [
  ["Design", "2.4 MB"],
  ["List of pages", "120 KB"],
  ["Search test", "860 KB"],
];

export default function DrawerStackBasic() {
  const [people, setPeople] = useState<Record<string, string>>({ "Lena Hoff": "Can edit", "Owen Adams": "Can edit", "Paige Nash": "Can comment", "Sam Ortiz": "Can view" });
  const names = Object.keys(people);

  return (
    <Card className="w-full max-w-sm gap-0 overflow-hidden p-0">
      <img src={cover} alt="Red sand dunes under a clear evening sky" className="aspect-2/1 w-full object-cover" />
      <div className="flex items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold">New docs site</h3>
          <p className="text-sm text-muted-foreground">Goes live on May 4</p>
        </div>
        <DrawerStack
          trigger={<Button variant="secondary">Settings</Button>}
          start="settings"
          pages={{
            settings: {
              title: "Project settings",
              content: (
                <div>
                  <img src={cover} alt="" className="mb-5 aspect-5/2 w-full rounded-xl object-cover" />
                  <dl className="mb-4 grid grid-cols-2 gap-4 border-b pb-4 text-sm">
                    <div>
                      <dt className="text-muted-foreground">Address</dt>
                      <dd className="mt-0.5 font-medium">docs.presets.example</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Goes live on</dt>
                      <dd className="mt-0.5 font-medium">May 4</dd>
                    </div>
                  </dl>
                  <DrawerStackLink to="people" value={`${names.length} people`}>
                    Who has access
                    <span className="block font-normal text-muted-foreground">See it, comment or change it</span>
                  </DrawerStackLink>
                  <DrawerStackLink to="dates" value="4 steps">
                    Dates
                    <span className="block font-normal text-muted-foreground">Next: all pages written on April 28</span>
                  </DrawerStackLink>
                  <DrawerStackLink to="files" value={`${files.length} files`}>
                    Files
                    <span className="block font-normal text-muted-foreground">Design, pages and tests</span>
                  </DrawerStackLink>
                  <DrawerStackLink to="messages" value="2 of 3 on">
                    Messages
                    <span className="block font-normal text-muted-foreground">What we write to you about</span>
                  </DrawerStackLink>
                </div>
              ),
            },
            dates: { title: "Dates", content: <List rows={dates} /> },
            files: { title: "Files", content: <List rows={files} /> },
            messages: { title: "Messages", content: <Messages /> },
            people: {
              title: "Who has access",
              content: (
                <div>
                  {names.map((name) => (
                    <DrawerStackLink key={name} to={name} value={people[name]}>
                      <span className="flex items-center gap-3">
                        <Avatar name={name} size="sm" aria-hidden="true" />
                        <span className="truncate">{name}</span>
                      </span>
                    </DrawerStackLink>
                  ))}
                </div>
              ),
            },
            ...Object.fromEntries(
              names.map((name) => [name, { title: name, content: <Role role={people[name]} onSave={(role) => setPeople({ ...people, [name]: role })} /> }]),
            ),
          }}
        />
      </div>
    </Card>
  );
}

function Role({ role, onSave }: { role: string; onSave: (role: string) => void }) {
  const { back } = useDrawerStack();
  const [chosen, setChosen] = useState(role);

  return (
    <div className="grid gap-6">
      <RadioGroup aria-label="Role" value={chosen} onValueChange={setChosen} className="gap-4">
        {roles.map(({ id, text }) => (
          <label key={id} className="flex cursor-pointer gap-3 text-sm">
            <Radio value={id} />
            <span>
              <span className="block font-medium">{id}</span>
              <span className="block text-muted-foreground">{text}</span>
            </span>
          </label>
        ))}
      </RadioGroup>
      <Button
        className="justify-self-start"
        onClick={() => {
          onSave(chosen);
          back();
        }}
      >
        Save role
      </Button>
    </div>
  );
}

function List({ rows }: { rows: string[][] }) {
  return (
    <dl className="divide-y text-sm">
      {rows.map(([name, value]) => (
        <div key={name} className="flex justify-between gap-3 py-3 first:pt-1">
          <dt className="font-medium">{name}</dt>
          <dd className="text-muted-foreground">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Messages() {
  return (
    <div className="grid gap-5 pt-1">
      {["New comments", "Changes to the date", "Weekly summary"].map((name, index) => (
        <label key={name} className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium">
          {name}
          <Switch defaultChecked={index < 2} />
        </label>
      ))}
    </div>
  );
}
