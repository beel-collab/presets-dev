import type { ImportField } from "@/components/presets/import-wizard-fields";

// Sample content: a customer.
export const fields: ImportField[] = [
  { id: "name", label: "Name", required: true, words: ["full name", "customer", "contact", "nombre", "nom"] },
  {
    id: "email",
    label: "Email",
    required: true,
    unique: true,
    words: ["e-mail", "mail", "email address", "correo"],
    check: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(value) ? undefined : "This is not an email"),
  },
  { id: "phone", label: "Phone", words: ["telephone", "mobile", "tel", "phone number", "cell"], check: (value) => (value.replace(/\D/g, "").length >= 6 ? undefined : "This number is too short") },
  { id: "city", label: "City", words: ["town", "place", "ort", "location"] },
  { id: "plan", label: "Plan", words: ["type", "tier", "package", "subscription"], options: ["Free", "Team", "Business"] },
];
