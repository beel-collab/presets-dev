"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Checklist } from "@/components/presets/checklist";

const steps = [
  { id: "account", title: "Create your account", description: "You signed up as lena@example.com." },
  { id: "project", title: "Add your first project", description: "A project holds the jobs, files and people for one client.", button: "Add a project" },
  { id: "team", title: "Invite two people", description: "Work moves faster when your crew sees the same map.", button: "Invite people" },
  { id: "phone", title: "Get the app on your phone", description: "You can add photos and notes on site, also without a connection.", button: "Send me the link" },
];

export default function ChecklistBasic() {
  // Replace with what your server knows. Here, pressing the button is enough.
  const [done, setDone] = useState(["account"]);

  return (
    <Checklist
      className="max-w-md"
      title="Get started"
      items={steps.map(({ button, ...step }) => ({
        ...step,
        done: done.includes(step.id),
        action: button && (
          <Button size="sm" onClick={() => setDone([...done, step.id])}>
            {button}
          </Button>
        ),
      }))}
      doneText="Your crew can start today. You find this guide again under Help."
    />
  );
}
