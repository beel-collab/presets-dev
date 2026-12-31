import { TransferList } from "@/components/presets/transfer-list";

const columns = Object.entries({
  Order: ["Order number", "Date", "Status", "Sales channel", "Items", "Note from the customer"],
  Customer: ["Name", "Email", "Phone", "Language", "First order", "Orders so far"],
  Payment: ["Total", "Tax", "Discount", "Discount code", "Payment method", "Refunded"],
  Delivery: ["Address", "City", "Postcode", "Country", "Carrier", "Tracking number", "Sent on", "Arrived on"],
}).flatMap(([group, labels]) => labels.map((label) => ({ value: label, label, group, disabled: label === "Order number" })));

export default function TransferListBasic() {
  return (
    <TransferList
      className="max-w-2xl"
      label="All columns"
      chosenLabel="In the file"
      items={columns}
      defaultValue={["Order number", "Date", "Name", "Items", "Total", "Country"]}
      searchPlaceholder="Search columns"
      empty="Choose the columns you need. They come in this order."
    />
  );
}
