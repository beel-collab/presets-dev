"use client";

import { useTheme } from "next-themes";
import { useRef } from "react";
import type { Theme } from "@/components/presets/theme-switcher";
import { UserMenu } from "@/components/presets/user-menu";
import { PresetsLogo } from "@/registry/examples/logos/presets";

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

const links = [
  { label: "Your profile", href: "#profile", icon: <Icon path="M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 8 0 0 1 16 0" /> },
  { label: "Settings", href: "#settings", keys: "mod+,", icon: <Icon path="M4 7h9M17 7h3M4 17h3M11 17h9M17 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM11 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" /> },
  { label: "People", href: "#people", note: "12", icon: <Icon path="M12.5 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.6a6.5 6.5 0 0 1 3 5.4" /> },
  { label: "What is new", href: "#new", note: "Release 4.2", icon: <Icon path="M4 11v2a1 1 0 0 0 1 1h2l8 4.5v-13L7 10H5a1 1 0 0 0-1 1ZM8 14.5V19h2.5M18.5 9.5a4 4 0 0 1 0 5" /> },
  { label: "Help", href: "#help", external: true, icon: <Icon path="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 16.8v.1" /> },
];
const plan = { name: "Team plan", href: "#plan", used: 0.824, detail: "8,240 of 10,000 build minutes" };

const projects = [
  { name: "Website", detail: "Live since 9:12" },
  { name: "Checkout", detail: "Building, 2 minutes left" },
  { name: "Mobile app", detail: "Live since Monday" },
  { name: "Help center", detail: "Live since December 4" },
  { name: "Status page", detail: "The last build failed" },
  { name: "Email service", detail: "Live since November 30" },
];

export default function UserMenuBasic() {
  // This example uses next-themes. Any other way to read and save the theme works too.
  const { theme, setTheme } = useTheme();
  const tries = useRef(0);

  async function signOut() {
    // Stands in for your server. The first try fails, so you can see what happens then.
    await new Promise((done) => setTimeout(done, 900));
    tries.current += 1;
    if (tries.current === 1) throw new Error();
  }

  return (
    // As tall as the open menu, which starts open here so you can see it.
    <div className="h-134 w-full max-w-2xl overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <header className="flex h-14 items-center justify-between gap-4 border-b ps-4 pe-2">
        <PresetsLogo />
        <UserMenu
          defaultOpen
          user={{ name: "Lena Hoff", email: "lena@presets.example" }}
          plan={plan}
          links={links}
          theme={theme as Theme}
          onThemeChange={setTheme}
          onSignOut={signOut}
        />
      </header>
      <div className="p-4">
        <h3 className="text-xl font-semibold tracking-tight">Projects</h3>
        <ul className="mt-2 divide-y text-sm">
          {projects.map(({ name, detail }) => (
            <li key={name} className="py-3">
              <p className="font-medium">{name}</p>
              <p className="text-muted-foreground">{detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
