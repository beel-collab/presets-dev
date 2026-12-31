import { HoverCard, HoverCardTrigger } from "@/components/presets/hover-card";
import { LinkPreview } from "@/components/presets/link-preview";
import { pages } from "@/registry/examples/link-preview/sample";

function PageLink({ url, children }: { url: string; children: string }) {
  return (
    <HoverCardTrigger href={url} target="_blank" rel="noopener noreferrer" card={<LinkPreview url={url} info={pages[url]} layout="card" className="-m-4 w-auto max-w-none rounded-none border-0" />}>
      {children}
    </HoverCardTrigger>
  );
}

export default function LinkPreviewText() {
  return (
    <HoverCard className="w-80">
      <p className="max-w-md text-lg leading-8 text-pretty">
        We put <PageLink url="https://presets.example/changelog/5-0">the notes for 5.0</PageLink> online today. Paige wrote about{" "}
        <PageLink url="https://blog.presets.example/faster-builds">the faster builds</PageLink>, and Sam moved <PageLink url="https://status.presets.example/march-20">the planned work</PageLink> to Saturday.
      </p>
    </HoverCard>
  );
}
