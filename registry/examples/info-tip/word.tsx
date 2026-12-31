import { InfoTip } from "@/components/presets/info-tip";

export default function InfoTipWord() {
  return (
    <p className="max-w-md text-pretty">
      Your invoices are{" "}
      <InfoTip label="Net 30" word="net 30">
        Customers have 30 days to pay, counted from the day on the invoice. <a href="#terms">Change it in your terms</a>
      </InfoTip>
      . After that we send a friendly reminder, and a{" "}
      <InfoTip label="Late fee" word="late fee">
        2% of the open amount, added once.
      </InfoTip>{" "}
      after two more weeks.
    </p>
  );
}
