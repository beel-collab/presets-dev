"use client";

import { useState } from "react";
import { Alert } from "@/components/presets/alert";
import { Button } from "@/components/presets/button";
import { CodeBlock } from "@/components/presets/code-block";
import { DocsSidebar } from "@/components/presets/docs-sidebar";
import { listPages } from "@/components/presets/docs-sidebar-find";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { sampleItems, type SamplePart, samplePages } from "./sample";

const versions = [
  { id: "4", label: "Version 4" },
  { id: "3", label: "Version 3" },
];

/** A handbook with eleven pages. */
export default function DocsSidebarBasic() {
  // In a real app both come from the address, such as usePathname() in Next.js.
  const [current, setCurrent] = useState("#approvals");
  const [version, setVersion] = useState("4");
  const [missing, setMissing] = useState<string>();
  const item = listPages(sampleItems[version]).find(({ href }) => href === current);
  const page = samplePages[current];

  function changeVersion(next: string) {
    const pages = listPages(sampleItems[next]);
    const isThere = pages.some(({ href }) => href === current);
    setVersion(next);
    setMissing(isThere ? undefined : item?.title);
    if (!isThere) setCurrent(pages[0].href);
  }

  return (
    <DocsSidebar
      items={sampleItems[version]}
      current={current}
      headings={page.parts}
      onNavigate={(href) => {
        setCurrent(href);
        setMissing(undefined);
      }}
      versions={versions}
      version={version}
      onVersionChange={changeVersion}
      brand={<PresetsLogo />}
    >
      {version !== "4" && (
        <Alert
          type={missing ? "warning" : undefined}
          title={missing ? `Version 3 has no page “${missing}”` : "You are reading about an older version"}
          className="mb-8"
          action={
            <Button variant="secondary" size="sm" onClick={() => changeVersion("4")}>
              Go to version 4
            </Button>
          }
        >
          {missing ? "So this is its first page." : "Some names were different."}
        </Alert>
      )}
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-[2.625rem] sm:leading-12">{item?.title}</h1>
      <p className="mt-4 text-lg leading-7 text-pretty text-muted-foreground">{page.intro}</p>
      {page.parts.map((part) => (
        <Part key={part.id} part={part} />
      ))}
    </DocsSidebar>
  );
}

function Part({ part: { id, title, text, steps, rows, tip, code } }: { part: SamplePart }) {
  return (
    <section className="mt-12 leading-7">
      <h2 id={id} className="text-xl font-semibold">
        {title}
      </h2>
      <p className="mt-3 text-pretty">{text}</p>
      {steps && (
        <ol className="mt-5 space-y-3">
          {steps.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span aria-hidden="true" className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold tabular-nums">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      )}
      {rows && (
        <table className="mt-5 w-full text-left text-sm tabular-nums">
          <tbody className="divide-y border-b">
            {rows.map((cells, index) => (
              <tr key={cells[0]}>
                {cells.map((cell, column) =>
                  index === 0 ? (
                    <th key={cell} scope="col" className="py-2.5 pr-3 font-medium text-muted-foreground">
                      {cell}
                    </th>
                  ) : (
                    <td key={cell} className={column === 0 ? "py-2.5 pr-3 font-medium" : "py-2.5 pr-3"}>
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {code && <CodeBlock title={code.title} lang={code.lang} code={code.text} className="mt-5" />}
      {tip && <p className="mt-5 rounded-lg bg-yellow-soft px-4 py-3 text-balance text-yellow-ink">{tip}</p>}
    </section>
  );
}
