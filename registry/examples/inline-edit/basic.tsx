"use client";

import { InlineEdit } from "@/components/presets/inline-edit";
import { photos } from "@/registry/examples/cover-flow/photos";

// Stands in for your server.
const save = () => new Promise((resolve) => setTimeout(resolve, 600));

export default function InlineEditBasic() {
  return (
    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-transparent bg-card shadow-(--shadow-box)">
      <img src={photos.dune(896, 352)} alt="The sun going down behind a sand dune" width={448} height={176} className="h-44 w-full object-cover" />
      <div className="p-5">
        <h3 className="text-2xl font-semibold tracking-tight">
          <InlineEdit label="Launch name" defaultValue="Launch of version 4.2" onSave={save} />
        </h3>
        <div className="mt-2 text-muted-foreground">
          <InlineEdit multiline label="Description" placeholder="Add a description" defaultValue="With Owen and Paige. The page goes live in the morning, the email goes out at noon." onSave={save} />
        </div>
        <dl className="mt-5 grid grid-cols-[6.5rem_1fr] gap-y-2 border-t pt-4">
          <dt className="py-0.5 text-muted-foreground">Budget</dt>
          <dd className="font-medium">
            <InlineEdit label="Budget" defaultValue="$1,200" validate={(value) => (/\d/.test(value) ? undefined : "Write an amount, such as $1,200.")} onSave={save} />
          </dd>
          <dt className="py-0.5 text-muted-foreground">Goes live</dt>
          <dd className="font-medium">
            <InlineEdit label="Launch day" defaultValue="Tuesday, March 16" onSave={save} />
          </dd>
          <dt className="py-0.5 text-muted-foreground">Video</dt>
          <dd>
            <InlineEdit label="Video" placeholder="Nobody has it yet" onSave={save} />
          </dd>
        </dl>
      </div>
    </div>
  );
}
