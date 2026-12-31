"use client";

import { AccountHealth } from "@/components/presets/account-health";
import type { Account } from "@/components/presets/account-health-reasons";

// Sample content: teams that deploy their apps with us, and pay each month. Quill Notes uses a little less every month, so it only shows in the longer time.
const accounts: Account[] = [
  { id: "osborn", name: "Osborn Logistics", contact: { name: "Alice Osborn", job: "head of engineering" }, monthly: 2300, renews: "2027-01-15", use: [44, 46, 45, 43, 47, 45, 46, 44, 45, 47, 46, 44, 45, 46, 46, 44, 47, 45, 48, 46, 43, 45, 38, 27, 21, 18], lastTalk: "2026-11-30", left: { name: "Noah Lindqvist", date: "2026-11-28" } },
  { id: "shaw", name: "Shaw Health", contact: { name: "Holly Shaw", job: "platform lead" }, monthly: 1850, renews: "2027-03-01", use: [37, 38, 36, 39, 38, 37, 39, 38, 37, 38, 40, 38, 37, 39, 38, 37, 39, 36, 38, 40, 37, 38, 35, 29, 28, 26], lastTalk: "2026-12-16", problem: { text: "Large builds stop after 20 minutes", since: "2026-12-12" } },
  { id: "harbor", name: "Harbor Finance", contact: { name: "Tomas Berg" }, monthly: 640, renews: "2027-01-20", use: [12, 12, 13, 12, 13, 12, 12, 13, 12, 12, 13, 12, 12, 13, 12, 13, 12, 12, 13, 12, 13, 12, 12, 11, 12, 12], lastTalk: "2026-09-14", unpaidSince: "2026-12-05" },
  { id: "nordlys", name: "Nordlys Studio", contact: { name: "Ines Duarte", job: "product lead" }, monthly: 980, renews: "2027-06-30", use: [21, 19, 24, 17, 22, 20, 25, 18, 21, 23, 19, 24, 20, 22, 18, 26, 15, 24, 19, 27, 17, 22, 16, 15, 14, 13], lastTalk: "2026-12-02" },
  { id: "fjord", name: "Fjord Bank", contact: { name: "Mira Solberg" }, monthly: 1420, renews: "2027-08-01", use: [24, 25, 24, 26, 25, 27, 26, 28, 27, 28, 29, 28, 30, 29, 30, 31, 29, 30, 32, 31, 30, 33, 32, 34, 33, 35], lastTalk: "2026-12-09" },
  { id: "lumen", name: "Lumen Labs", contact: { name: "Ella King", job: "founder" }, monthly: 720, renews: "2027-07-31", use: [15, 16, 15, 16, 17, 16, 15, 16, 17, 16, 16, 15, 16, 17, 16, 15, 16, 17, 16, 15, 16, 16, 17, 16, 16, 17], lastTalk: "2026-12-18", problem: { text: "An old domain is still in the list", since: "2026-12-21" } },
  { id: "quill", name: "Quill Notes", contact: { name: "Tom Quill" }, monthly: 310, renews: "2027-05-12", use: [10, 10, 10, 9, 10, 9, 9, 9, 9, 8, 9, 8, 8, 8, 8, 7, 8, 7, 7, 7, 8, 7, 6, 6, 7, 6], lastTalk: "2026-10-30" },
];

// Stands in for your server.
const save = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export default function AccountHealthBasic() {
  return <AccountHealth accounts={accounts} today="2026-12-23" sender="Lena Hoff" unit="Deployments" periods={[12, 26]} onAction={save} />;
}
