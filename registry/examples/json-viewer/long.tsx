import { JsonViewer } from "@/components/presets/json-viewer";

const cities = ["Lisbon", "Oslo", "Lyon", "Turin", "Ghent"];
const response = {
  total: 1200,
  "next page": "/v1/customers?page=2",
  customers: Array.from({ length: 1200 }, (_, index) => ({
    id: 9000 + index,
    name: `Customer ${index + 1}`,
    city: cities[(index * 7) % cities.length],
    active: index % 9 !== 0,
  })),
};

export default function JsonViewerLong() {
  return <JsonViewer label="Customers" data={response} pageSize={20} className="max-w-2xl" />;
}
