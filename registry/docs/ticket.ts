import type { ComponentDocs } from "./types";

export const ticket: ComponentDocs = {
  name: "ticket",
  whenToUse: ["A ticket, a pass or a coupon that people show, scan or print.", "The page after buying, for the thing they bought."],
  whenNotToUse: ["A receipt or an invoice. Use order-summary.", "A list of many bookings. Use a table or cards.", "A box that only needs to look nice. Use card."],
  examples: [
    { title: "A conference", description: "With a picture, and a real QR code on the stub.", file: "examples/ticket/basic.tsx" },
    { title: "A train", description: "Each part can have its own color.", file: "examples/ticket/train.tsx" },
    { title: "A coupon to use", description: "Press the button. The stub comes off and gets a stamp.", file: "examples/ticket/coupon.tsx" },
  ],
  parts: [
    {
      name: "Ticket",
      description: "Goes around the two parts and draws the shadow. On a narrow page the stub is below.",
      props: [{ name: "aria-label", type: "string", description: "What the ticket is for." }],
    },
    { name: "TicketMain", description: "The large part, which people keep. Give it a color with className." },
    {
      name: "TicketStub",
      description: "The part to tear off, usually with the code.",
      props: [
        { name: "used", type: "boolean", default: "false", description: "The stub comes off, gets a stamp, and what is on it is too faint to scan." },
        { name: "usedLabel", type: "string", default: '"Used"', description: "The word on the stamp, such as Checked in." },
      ],
    },
    {
      name: "TicketFields",
      description: "Small labels with their values, as many beside each other as fit.",
      props: [{ name: "fields", type: "{ label: string; value: ReactNode }[]", description: "What is on the ticket, such as the date and the seat." }],
    },
  ],
  keyboard: [],
  accessibility: [
    "The labels and values are a real list of terms, so each value is read with its label.",
    "A used ticket says so in words on the stamp, not only with a faint code.",
    "Give the code an alt text or an aria-label that says what it is for, and write the number beside it.",
    "With reduced motion the stub is off at once.",
  ],
  aiNotes: [
    "It does not make codes. Pass a picture from your server, or a QR code, as a child of TicketStub.",
    "Keep a QR code dark on white in both themes, with free space around it. Many scanners cannot read a light one.",
    "used only changes the look. Check on your server whether a ticket is still good.",
    "Do not give the parts a border or a shadow. The cut edge would cut it. Ticket draws its own edge.",
    "Colors set with a class on TicketMain and TicketStub are printed too. Hide your buttons with print:hidden.",
  ],
  related: ["card", "order-summary", "seat-map", "copy-button"],
};
