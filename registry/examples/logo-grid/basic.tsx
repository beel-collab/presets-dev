import { LogoGrid } from "@/components/presets/logo-grid";
import { tools } from "@/registry/examples/logos/tools";

export default function LogoGridBasic() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-6">
      <h3 className="text-center text-2xl font-semibold tracking-tight text-balance">Works with the tools you use</h3>
      <LogoGrid logos={tools.map((tool) => ({ ...tool, href: `#connect-${tool.name.toLowerCase()}` }))} linkLabel="Connect" />
    </div>
  );
}
