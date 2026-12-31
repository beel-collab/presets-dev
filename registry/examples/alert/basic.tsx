import { Alert } from "@/components/presets/alert";
import { Button } from "@/components/presets/button";

export default function AlertBasic() {
  return (
    <div className="w-full max-w-2xl">
      <h3 className="text-lg font-medium">Billing</h3>
      <Alert
        type="warning"
        title="Your card expires in 9 days"
        action={
          <Button size="sm" variant="secondary">
            Update card
          </Button>
        }
        closable
        className="mt-4"
      >
        Add a new one before May 31, so your team keeps its projects.
      </Alert>
      <dl className="mt-4 divide-y rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm">
        {[
          ["Plan", "Team, 12 people"],
          ["Next invoice", "$228 on June 1"],
          ["Card", "•••• 4021, valid until May 31"],
        ].map(([name, value]) => (
          <div key={name} className="flex justify-between gap-6 px-4 py-3">
            <dt className="text-muted-foreground">{name}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
