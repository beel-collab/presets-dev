"use client";

import { Avatar } from "@/components/presets/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLink,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/presets/dropdown-menu";

export default function DropdownMenuAccount() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="cursor-pointer rounded-full outline-ring focus-visible:outline-2 focus-visible:outline-offset-2">
        <Avatar name="Maya Lind" />
        <span className="sr-only">, your account</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60">
        <div className="flex items-center gap-2.5 p-2 text-sm">
          <Avatar name="Maya Lind" aria-hidden="true" />
          <div className="min-w-0">
            <p className="truncate font-medium">Maya Lind</p>
            <p className="truncate text-xs text-muted-foreground">maya@presets.example</p>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuLink href="#profile">Profile</DropdownMenuLink>
        <DropdownMenuLink href="#billing">Billing</DropdownMenuLink>
        <DropdownMenuSeparator />
        <DropdownMenuItem>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
