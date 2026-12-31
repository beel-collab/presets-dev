import { notFound } from "next/navigation";
import { Example } from "@/components/example";
import { blocks, components, screens } from "@/registry/docs";

const pieces = [...components, ...blocks, ...screens];

/** One example and nothing around it. */
export default async function PreviewPage({ params }: PageProps<"/preview/[name]/[example]">) {
  const { name, example } = await params;
  const piece = pieces.find((one) => one.name === name);
  const file = piece?.examples[Number(example) - 1]?.file;
  if (!file) notFound();
  if (piece.fullPage) return <Example file={file} />;
  return (
    <main className="grid min-h-dvh grid-cols-[minmax(0,1fr)] content-center justify-items-center overflow-x-clip p-5 sm:p-10">
      <Example file={file} />
    </main>
  );
}
