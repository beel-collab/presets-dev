"use client";

import { DropdownMenuItem } from "@/components/presets/dropdown-menu";
import { UserMenu } from "@/components/presets/user-menu";

export default function UserMenuCompact() {
  return (
    <UserMenu
      compact
      align="center"
      user={{ name: "Alexandra Papadopoulou-Montgomery", email: "alexandra.papadopoulou-montgomery@harborfinance.example" }}
      links={[{ label: "Your profile", href: "#profile" }]}
      onSignOut={() => new Promise((done) => setTimeout(done, 900))}
    >
      <DropdownMenuItem>Invite people</DropdownMenuItem>
    </UserMenu>
  );
}
