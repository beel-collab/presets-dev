import { InstallSnippet } from "@/components/presets/install-snippet";

export default function InstallSnippetBasic() {
  return (
    <ol className="flex w-full max-w-lg flex-col gap-6">
      <li>
        <h3 className="mb-2.5 font-semibold">1. Install the packages</h3>
        <InstallSnippet packages="@base-ui/react class-variance-authority" />
      </li>
      <li>
        <h3 className="mb-2.5 font-semibold">2. Create the settings file</h3>
        <InstallSnippet run="shadcn init" tabs={false} />
      </li>
      <li>
        <h3 className="mb-2.5 font-semibold">3. Start your app</h3>
        <InstallSnippet script="dev" tabs={false} />
      </li>
    </ol>
  );
}
