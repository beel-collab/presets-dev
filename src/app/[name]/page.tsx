import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Example } from "@/components/example";
import { ThemeChoice } from "@/components/theme-choice";
import { blocks, components, screens } from "@/registry/docs";

type Props = PageProps<"/[name]">;

const pieces = [...components, ...blocks, ...screens];
const findPiece = async ({ params }: Props) => {
  const { name } = await params;
  return pieces.find((piece) => piece.name === name);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await findPiece(props))?.title };
}

const link = "rounded-sm underline underline-offset-4 outline-ring focus-visible:outline-2";

/** One piece with all its examples. */
export default async function PiecePage(props: Props) {
  const piece = await findPiece(props);
  if (!piece) notFound();
  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <div className="flex items-center justify-between gap-4">
        <Link href="/" className={`${link} text-muted-foreground`}>
          All pieces
        </Link>
        <ThemeChoice />
      </div>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">{piece.title}</h1>
      <p className="mt-1 text-muted-foreground">{piece.description}</p>
      <p className="mt-3 flex flex-wrap gap-x-5 text-sm">
        <code>registry/{piece.files[0].replace(/^registry\//, "")}</code>
        <a href={`https://presets.dev${piece.href}`} className={link}>
          Props and notes
        </a>
      </p>
      {piece.examples.map(({ title, description, file }, index) => (
        <section key={file} className="mt-10">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 className="font-semibold">{title}</h2>
            <a href={`/preview/${piece.name}/${index + 1}`} className={`${link} shrink-0 text-sm text-muted-foreground`}>
              Open on its own
            </a>
          </div>
          {description && <p className="mb-3 text-sm text-muted-foreground">{description}</p>}
          {piece.fullPage ? (
            <iframe title={title} src={`/preview/${piece.name}/${index + 1}`} loading="lazy" className="h-[48rem] w-full rounded-lg border" />
          ) : (
            <div className="grid grid-cols-[minmax(0,1fr)] justify-items-center rounded-lg border p-5 sm:p-10">
              <Example file={file} />
            </div>
          )}
        </section>
      ))}
    </main>
  );
}
