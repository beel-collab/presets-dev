import { JsonViewer } from "@/components/presets/json-viewer";

const event = {
  id: "evt_8Kd02mXq",
  type: "invoice.paid",
  created_at: "2026-05-14T15:42:08Z",
  live: true,
  attempt: 1,
  data: {
    invoice: "INV-2317",
    amount: 480,
    currency: "usd",
    paid_at: 1778773328,
    receipt_url: "https://billing.example.com/receipts/INV-2317",
    customer: { name: "Presets", email: "billing@presets.example", country: "PT", tax_id: null },
    lines: [
      { name: "Team plan", seats: 12, price: 30 },
      { name: "Extra storage", seats: 1, price: 120 },
    ],
    note: "Paid by bank transfer. The customer asked for one invoice for both offices, with the tax number of the Lisbon office on it.",
  },
  request: { id: "req_51cPz", key: null },
  tags: [],
};

export default function JsonViewerBasic() {
  return <JsonViewer label="Webhook event" data={event} className="max-w-2xl" />;
}
