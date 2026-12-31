"use client";

import { Invoices } from "@/components/presets/invoices";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { business, invoices, pages } from "./sample";

// Sample content.
const user = { name: "Lena Hoff", email: "lena@presets.example" };

// Stands in for your server. It takes a moment and always works. No email goes out.
const wait = () => new Promise((resolve) => setTimeout(resolve, 300));

export default function InvoicesBasic() {
  return (
    <Invoices
      business={{ ...business, logo: <PresetsLogo /> }}
      today="2026-12-21"
      invoices={invoices}
      onSave={wait}
      onSend={wait}
      onRemind={wait}
      pages={pages}
      current="#invoices"
      user={user}
      onSignOut={wait}
    />
  );
}
