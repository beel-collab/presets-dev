import { CopyValue } from "@/components/presets/copy-button";

const details = [
  { name: "API address", value: "https://api.presets.example/v2/workspaces/north-star/events" },
  { name: "Project ID", value: "prj_7Qm2vX94bTzK" },
  { name: "Secret key", value: "presets_test_sample_key_3f9a", shown: "presets_test_••••3f9a" },
];

export default function CopyButtonValues() {
  return (
    <div className="w-full max-w-lg rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <div className="px-4 pt-4 pb-1">
        <h3 className="font-semibold">Connect your app</h3>
      </div>
      <dl className="px-4 pb-3 text-sm">
        {details.map(({ name, value, shown }) => (
          <div key={name} className="flex items-center justify-between gap-4 py-1">
            <dt className="shrink-0 text-muted-foreground">{name}</dt>
            <dd className="-me-2 flex min-w-0 justify-end">
              <CopyValue value={value}>{shown}</CopyValue>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
