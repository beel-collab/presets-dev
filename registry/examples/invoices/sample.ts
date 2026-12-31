import type { TopBarPage } from "@/components/presets/top-bar";
import type { Business } from "@/components/presets/invoices-business";
import type { Customer, Invoice } from "@/components/presets/invoices-sums";

// Sample content: a platform for software teams that writes invoices for its work with customers.
export const business: Business = {
  name: "Presets",
  address: "18 Quay Street\nPortland, ME 04101",
  email: "billing@presets.example",
  prefix: "PR-",
  pay: "Bank transfer to Presets, account 0042 1187 at Fjord Bank",
  taxRate: 550,
  daysToPay: 14,
};

const people: Record<string, Customer> = {
  lumen: { name: "Lumen Labs", email: "accounts@lumenlabs.example", address: "204 Congress Street\nPortland, ME 04101" },
  nordlys: { name: "Nordlys Studio", email: "ines@nordlys.example", address: "9 Wharf Lane\nBath, ME 04530" },
  shaw: { name: "Shaw Health", email: "finance@shawhealth.example", address: "71 Harbor Road\nRockland, ME 04841" },
  osborn: { name: "Osborn Logistics", email: "alice@osborn.example", address: "33 Elm Street\nBrunswick, ME 04011" },
  harbor: { name: "Harbor Finance", email: "invoices@harborfinance.example", address: "5 Mill Yard, Unit 12\nBiddeford, ME 04005" },
  adams: { name: "Adams Software", email: "office@adamssoftware.example", address: "148 Main Street\nSaco, ME 04072" },
  kestrel: { name: "Kestrel Freight", email: "billing@kestrel.example", address: "2 Lighthouse Walk\nCamden, ME 04843" },
};

type Row = [text: string, quantity: number, price: number];
type More = Partial<Pick<Invoice, "sent" | "paid" | "reminders" | "note">>;

function make(number: number | undefined, customer: keyof typeof people, due: string, rows: Row[], more: More = {}): Invoice {
  const id = number ? String(number) : `draft-${customer}`;
  const lines = rows.map(([text, quantity, price], index) => ({ id: `${id}-${index}`, text, quantity, price }));
  return { id, number, customer: people[customer], due, lines, taxRate: business.taxRate, reminders: [], note: "", ...more };
}

export const invoices: Invoice[] = [
  make(1038, "lumen", "2026-11-23", [["Move to the new platform, hours", 24, 15000], ["Load test", 1, 48000], ["Test servers, months", 3, 12000], ["Discount for the second project", 1, -45000]], {
    sent: "2026-11-09",
    reminders: ["2026-12-01", "2026-12-14"],
    note: "Thank you for working with us again. The results of the load test are in your project.",
  }),
  make(1043, "shaw", "2026-12-09", [["Security review", 1, 165000], ["Report for the auditors, hours", 3, 15000]], { sent: "2026-11-25", reminders: ["2026-12-16"] }),
  make(1044, "osborn", "2026-12-18", [["Setup of three agents", 3, 24000], ["Training for the team, hours", 2.5, 15000]], { sent: "2026-12-04" }),
  make(undefined, "harbor", "2027-01-04", [["Import of old reports, hours", 9.5, 15000], ["Own domains, setup", 6, 1500]]),
  make(1045, "nordlys", "2026-12-28", [["Sign-in with company accounts", 1, 72000], ["Help with the launch, hours", 2, 15000]], { sent: "2026-12-14" }),
  make(1046, "adams", "2027-01-02", [["Changes to the billing page, hours", 7.5, 15000]], { sent: "2026-12-19", note: "The last changes go live on Tuesday." }),
  make(1042, "kestrel", "2026-12-15", [["Agent that reads delivery notes", 1, 118000]], { sent: "2026-12-01", paid: "2026-12-12" }),
  make(1041, "lumen", "2026-12-03", [["Move to the new platform, hours", 10, 15000], ["Own domains, setup", 20, 1500]], { sent: "2026-11-19", paid: "2026-12-02" }),
  make(1040, "harbor", "2026-12-01", [["Test project, one week", 1, 38000]], { sent: "2026-11-17", paid: "2026-11-20" }),
  make(1039, "nordlys", "2026-11-20", [["Design review, hours", 2, 15000], ["Status page, setup", 1, 52000]], { sent: "2026-11-06", paid: "2026-11-24" }),
  make(1037, "adams", "2026-11-06", [["Workshop about API keys", 1, 54000]], { sent: "2026-10-23", paid: "2026-11-05" }),
  make(1036, "osborn", "2026-10-30", [["First version of the driver app, hours", 12, 15000]], { sent: "2026-10-16", paid: "2026-10-28" }),
  make(1035, "kestrel", "2026-10-22", [["Plan for the first agent, hours", 6, 15000]], { sent: "2026-10-08", paid: "2026-10-21" }),
];

export const pages: TopBarPage[] = [
  { label: "Projects", href: "#projects", icon: "M3 6h6l2 2.5h10V19H3z" },
  { label: "Customers", href: "#customers", icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 15c2 .8 3 2.5 3 5" },
  { label: "Invoices", href: "#invoices", icon: "M3 6h18v12H3zM3 10h18M7 14.5h3" },
];
