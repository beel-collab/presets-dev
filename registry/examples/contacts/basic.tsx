"use client";

import { Contacts } from "@/components/presets/contacts";
import { colleagues, contacts, pages, today, user, workspaces } from "./sample";

// Stands in for your server.
const save = () => new Promise((resolve) => setTimeout(resolve, 400));

export default function ContactsBasic() {
  return (
    <Contacts
      contacts={contacts}
      today={today}
      colleagues={colleagues}
      defaultSelected="paige"
      onSave={save}
      onKeepBoth={save}
      user={user}
      workspaces={workspaces}
      pages={pages}
      current="#customers"
      onSaveFavorites={save}
      onSignOut={save}
    />
  );
}
