import { InstallSnippet } from "@/components/presets/install-snippet";

export default function InstallSnippetDev() {
  return <InstallSnippet packages="vitest @testing-library/react @types/node" dev className="max-w-md" />;
}
