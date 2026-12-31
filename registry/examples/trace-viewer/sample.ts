import type { TraceSpan } from "@/components/presets/trace-viewer";

export const spans: TraceSpan[] = [
  { id: "1", name: "POST /answer", service: "Website", start: 0, duration: 3420, error: "502 The answer was not saved", details: { Status: 502, Region: "Frankfurt" } },
  { id: "2", parent: "1", name: "Check the sign-in", service: "Accounts", start: 12, duration: 46, details: { Person: "lena.hoff" } },
  { id: "3", parent: "1", name: "Find pages that fit", service: "Search", start: 66, duration: 1540, details: { Question: "How do I replace an API key?", Found: 8 } },
  { id: "4", parent: "3", name: "Turn the question into numbers", service: "AI", start: 74, duration: 128 },
  { id: "5", parent: "3", name: "Look up 200 pages", service: "Database", start: 210, duration: 92, details: { Rows: 200 } },
  { id: "6", parent: "3", name: "Sort them by how well they fit", service: "Search", start: 308, duration: 1286, details: { Pages: 200, "Kept from last time": false } },
  { id: "7", parent: "1", name: "Write the answer", service: "AI", start: 1614, duration: 980, details: { Model: "Presets Medium", "Tokens read": 5210, "Tokens written": 164 } },
  { id: "8", parent: "7", name: "First word", service: "AI", start: 1614, duration: 310 },
  { id: "9", parent: "1", name: "Save the chat", service: "Website", start: 2602, duration: 804, error: "Gave up after 3 tries" },
  { id: "10", parent: "9", name: "Save, first try", service: "Database", start: 2604, duration: 250, error: "Timeout: no free connection after 250ms\npool size 10, in use 10, waiting 34", details: { Table: "chats", Query: "insert into chats (id, person, answer) values ($1, $2, $3)" } },
  { id: "11", parent: "9", name: "Save, second try", service: "Database", start: 2874, duration: 250, error: "Timeout: no free connection after 250ms" },
  { id: "12", parent: "9", name: "Save, third try", service: "Database", start: 3154, duration: 250, error: "Timeout: no free connection after 250ms" },
];

export const slow: TraceSpan[] = [
  { id: "a", name: "Sunday report", service: "Worker", start: 0, duration: 96_400 },
  ...["Deployments", "Errors", "Visitors", "Tickets"].map((name, index) => ({ id: `r${index}`, parent: "a", name: `Read ${name.toLowerCase()}`, service: "Database", start: 200 + index * 900, duration: [4200, 1800, 62_000, 2400][index], details: { Table: name.toLowerCase() } })),
  { id: "sum", parent: "a", name: "Write the summary", service: "AI", start: 65_300, duration: 21_500 },
  { id: "mail", parent: "a", name: "Send it to 14 people", service: "Mail", start: 87_000 },
];
