import type { ComponentDocs } from "./types";

export const domainSetup: ComponentDocs = {
  name: "domain-setup",
  whenToUse: ["The page where people connect a domain they own to the site they made with your product."],
  whenNotToUse: [
    "Selling domains. This block starts with a domain that people have.",
    "Any other list of values to copy. Use copy button.",
  ],
  examples: [
    {
      title: "Domain setup",
      description: "Press Check now a few times. One more record is found each time.",
      file: "examples/domain-setup/basic.tsx",
    },
  ],
  parts: [
    {
      name: "DomainSetup",
      props: [
        { name: "domain", type: "Domain | null", description: "Leave it out while you load. The name and the records to add, each with its last result. null shows the form for a new domain." },
        { name: "site", type: "string", default: '"Your site"', description: "What the domain leads to. It stands in the sentence people see when it is connected." },
        { name: "onConnect", type: "(name: string) => Promise<DnsRecord[]>", description: "Keeps a new domain and returns the records for it. Throw an error when it did not work." },
        { name: "onCheck", type: "(domain: Domain) => Promise<Record<string, RecordResult>>", description: "Looks the records up and returns a result for each record id. Throw an error when you could not look." },
        { name: "onRemove", type: "(name: string) => Promise<unknown>", description: "Removes the domain. Throw an error when it did not work." },
        { name: "every", type: "number", default: "60", description: "How often it checks by itself while the page is open, in seconds. 0 turns it off." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when domain is missing." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter on a name or value", action: "Copies it." },
    { keys: "Escape", action: "While it asks about removing the domain: keeps it." },
  ],
  accessibility: [
    "Each record says its own state in words, not only with a color.",
    "After a domain is connected or removed, the focus moves to the title. A check only moves it, to the title too, when the pressed button goes away because all is found.",
    "How many records were found is read out after each check.",
  ],
  aiNotes: [
    "Pass onConnect, onCheck and onRemove from your server. The example finds one more record with each check.",
    "Look the records up on your server, best at the name servers of the domain itself, so an old answer does not stay for hours.",
    "Return wrong, extra or misplaced with found when you can. That is what tells people what to change.",
    "Ask for a TXT record with a value of its own for each account, so nobody can connect a domain that is not theirs.",
    "It checks again by itself every minute until all records are found. Set every to 0 to stop that.",
    "Connected means that the records are right. If you still have to make a certificate for https, say so before you call it done.",
    "The addresses in the example are reserved for examples and lead nowhere.",
  ],
  related: ["copy-button", "env-variables", "uptime-status"],
};
