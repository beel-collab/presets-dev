import { DotLoader } from "@/components/presets/dot-loader";

export default function DotLoaderFiles() {
  return (
    <ul className="w-full max-w-md divide-y rounded-2xl border border-transparent bg-card shadow-(--shadow-box) text-sm">
      <li className="flex items-center gap-4 px-4 py-4">
        <DotLoader labels={{ working: "Writing" }} />
        <div className="min-w-0">
          <p className="font-medium">Customer call, December 14</p>
          <p className="text-muted-foreground">Writing down what was said</p>
        </div>
      </li>
      <li className="flex items-center gap-4 px-4 py-4">
        <DotLoader value={62} labels={{ working: "Uploading" }} />
        <div className="min-w-0">
          <p className="font-medium">Recording of the new checkout</p>
          <p className="text-muted-foreground tabular-nums">Uploading, 62%</p>
        </div>
      </li>
      <li className="flex items-center gap-4 px-4 py-4">
        <DotLoader status="done" />
        <div className="min-w-0">
          <p className="font-medium">Notes for release 4.2</p>
          <p className="text-muted-foreground">Ready to send</p>
        </div>
      </li>
      <li className="flex items-center gap-4 px-4 py-4">
        <DotLoader status="error" />
        <div className="min-w-0">
          <p className="font-medium">Contract with Fjord Bank</p>
          <p className="text-muted-foreground">Could not open it. The file has a password.</p>
        </div>
      </li>
    </ul>
  );
}
