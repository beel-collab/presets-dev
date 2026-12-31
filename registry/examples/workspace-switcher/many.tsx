"use client";

import { useState } from "react";
import { WorkspaceSwitcher } from "@/components/presets/workspace-switcher";

const names = [
  "Adams Software", "Birch Analytics", "Brandt Systems", "Fjord Bank", "Harbor Finance", "Harbor Finance Labs", "Lumen Labs",
  "Nordlys Studio", "Osborn Logistics Warehouse and Delivery Software", "Ortiz Cloud", "Shaw Health", "Weber Data",
];
const customers = names.map((name, index) => ({ id: name, name, detail: `${(index * 7) % 23 + 2} people`, role: index % 4 === 3 ? "Owner" : "Developer" }));

export default function WorkspaceSwitcherMany() {
  const [id, setId] = useState("Harbor Finance");

  return (
    <div className="w-full max-w-64 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-1.5">
      <WorkspaceSwitcher
        noun="company"
        workspaces={customers}
        value={id}
        onValueChange={async (next) => {
          // Stands in for your server.
          await new Promise((done) => setTimeout(done, 800));
          // One of them fails, so you can see what happens then.
          if (next === "Birch Analytics") throw new Error();
          setId(next);
        }}
      />
    </div>
  );
}
