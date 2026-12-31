import { Stepper } from "@/components/presets/stepper";

export default function StepperVertical() {
  return (
    <div className="w-full max-w-sm rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-5">
      <h3 className="mb-5 font-medium">Version 4.2.0</h3>
      <Stepper
        orientation="vertical"
        current={2}
        steps={[
          { title: "Built", description: "Mon, 9:12 AM" },
          { title: "Tested", description: "Mon, 3:40 PM, all 412 tests passed" },
          { title: "Going live", description: "10% of people have it since this morning. No errors so far." },
          { title: "Live for everyone", description: "Expected today by 5 PM" },
        ]}
      />
    </div>
  );
}
