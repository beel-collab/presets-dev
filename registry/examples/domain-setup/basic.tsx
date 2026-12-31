"use client";

import { type Domain, DomainSetup } from "@/components/presets/domain-setup";
import type { DnsRecord, RecordResult } from "@/components/presets/domain-setup-records";

// Sample content. The addresses are reserved for examples and lead nowhere.
const sampleRecords: DnsRecord[] = [
  { id: "a", type: "A", name: "@", value: "192.0.2.24", result: { state: "new" } },
  { id: "www", type: "CNAME", name: "www", value: "sites.presets.example", result: { state: "new" } },
  { id: "proof", type: "TXT", name: "_presets-check", value: "presets-demo-hof-lena-7q2m", result: { state: "new" } },
];
const sampleResults: RecordResult[] = [{ state: "wrong", found: "203.0.113.9" }, { state: "found" }, { state: "missing" }];
const sampleDomain: Domain = { name: "hof-lena.example", records: sampleRecords.map((record, index) => ({ ...record, result: sampleResults[index] })) };

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

// Stands in for your server. It keeps the domain and returns the records for it.
async function connectDomain() {
  await wait(800);
  return sampleRecords;
}

// Stands in for your server. Each check finds one more record.
async function checkDomain(domain: Domain): Promise<Record<string, RecordResult>> {
  await wait(900);
  const open = domain.records.filter(({ result }) => result.state !== "found").at(-1);
  return Object.fromEntries(domain.records.map(({ id, result }) => [id, id === open?.id ? { state: "found" } : result.state === "new" ? { state: "missing" } : result]));
}

export default function DomainSetupBasic() {
  return <DomainSetup domain={sampleDomain} onConnect={connectDomain} onCheck={checkDomain} onRemove={() => wait(600)} />;
}
