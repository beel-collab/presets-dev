"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "@/components/presets/alert";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { ImportColumns } from "@/components/presets/import-wizard-columns";
import { writeCsv } from "@/components/presets/import-wizard-csv";
import { findProblems, type ImportField, matchColumns, toRows } from "@/components/presets/import-wizard-fields";
import { type ImportedFile, ImportFile, saveFile, TextButton } from "@/components/presets/import-wizard-file";
import { Check, ImportFix } from "@/components/presets/import-wizard-fix";
import { Progress } from "@/components/presets/progress";
import { Stepper } from "@/components/presets/stepper";
import { cn } from "@/lib/utils";

const batchSize = 100;
const write = new Intl.NumberFormat("en-US").format;

export interface ImportWizardProps {
  /** What each row can hold: its name, the words that match it to a column, and what is a mistake. Write the list outside your component. */
  fields: ImportField[];
  /** What a row is, such as "customer". */
  one: string;
  /** More than one of them, such as "customers". */
  many: string;
  /** Saves up to 100 rows, and is called again until all are in. Throw an error when they were not saved. */
  onImport: (rows: Record<string, string>[]) => Promise<unknown>;
  /** The text of a CSV file for people who only want to try it. Without it, that button is not there. */
  sampleFile?: string;
  className?: string;
}

export function ImportWizard({ fields, one, many, onImport, sampleFile, className }: ImportWizardProps) {
  const amount = (count: number) => `${write(count)} ${count === 1 ? one : many}`;
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [file, setFile] = useState<ImportedFile>();
  const [hasNames, setHasNames] = useState(true);
  const [matches, setMatches] = useState<(string | null)[]>([]);
  const [missing, setMissing] = useState("");
  /** Cells that people changed, by row number and field. */
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [leftOut, setLeftOut] = useState<ReadonlySet<number>>(new Set());
  const [status, setStatus] = useState<"open" | "importing" | "failed">("open");
  const [saved, setSaved] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const isGone = useRef(false);

  const body = useMemo(() => file?.rows.slice(hasNames ? 1 : 0) ?? [], [file, hasNames]);
  const names = useMemo(() => nameColumns(file, hasNames), [file, hasNames]);
  const original = useMemo(() => toRows(fields, body, matches, {}), [fields, body, matches]);
  // With many thousands of rows, checking all of them must not hold up the typing.
  const checkedEdits = useDeferredValue(edits);
  const rows = useMemo(() => toRows(fields, body, matches, checkedEdits), [fields, body, matches, checkedEdits]);
  const problems = useMemo(() => findProblems(fields, rows, leftOut), [fields, rows, leftOut]);
  const ready = rows.filter(({ number }) => !problems.has(number) && !leftOut.has(number));
  const toFix = [...problems.keys()].filter((number) => !leftOut.has(number)).length;
  /** A field that is wrong nearly everywhere has the wrong column. */
  const suspect = fields.find(({ id }) => body.length > 3 && [...problems.values()].filter((wrong) => wrong[id]).length > body.length * 0.8);

  const before = useRef(step);
  useEffect(() => {
    if (before.current === step) return;
    before.current = step;
    heading.current?.focus({ preventScroll: true });
    if (card.current && card.current.getBoundingClientRect().top < 0) card.current.scrollIntoView({ block: "start" });
  }, [step]);

  useEffect(() => {
    isGone.current = false;
    return () => void (isGone.current = true);
  }, []);

  function readColumns(next: ImportedFile, withNames: boolean) {
    setHasNames(withNames);
    setMatches(matchColumns(fields, nameColumns(next, withNames), next.rows.slice(withNames ? 1 : 0)));
    setEdits({});
    setLeftOut(new Set());
    setMissing("");
  }

  function checkColumns() {
    const without = fields.filter(({ id, required }) => required && !matches.includes(id));
    if (!without.length) return setStep(2);
    setMissing(`Choose a column for ${without.map(({ label }) => label).join(" and ")}.`);
    card.current?.querySelector<HTMLElement>(`[data-column="${Math.max(matches.indexOf(null), 0)}"]`)?.focus();
  }

  async function importRows() {
    setStatus("importing");
    let count = saved;
    try {
      // After an error it goes on where it stopped, so nothing is saved twice.
      while (count < ready.length) {
        const batch = ready.slice(count, count + batchSize);
        await onImport(batch.map(({ values }) => values));
        if (isGone.current) return;
        count += batch.length;
        setSaved(count);
      }
      setStatus("open");
      setStep(3);
    } catch {
      setStatus("failed");
    }
  }

  function startOver() {
    setFile(undefined);
    setSaved(0);
    setStep(0);
  }

  function saveLeftOut() {
    const rest = body.filter(({ number }) => problems.has(number) || leftOut.has(number));
    const reasons = (number: number) => Object.values(problems.get(number) ?? {}).join(". ") || "Left out";
    saveFile("rows-left-out.csv", writeCsv([[...names, "What is wrong"], ...rest.map(({ number, cells }) => [...names.map((_, column) => cells[column] ?? ""), reasons(number)])]));
  }

  const rest = body.length - ready.length;
  const isBusy = status === "importing";
  const isLocked = isBusy || (status === "failed" && saved > 0);
  const titles = [
    `Bring in your ${many}`,
    "Where does each column go?",
    toFix ? `${write(toFix)} ${toFix === 1 ? "row needs" : "rows need"} a look` : "Every row is ready",
    `${amount(saved)} imported`,
  ];

  return (
    <Card ref={card} className={cn("@container w-full max-w-3xl scroll-mt-4 gap-0 p-0", className)}>
      <div className="border-b p-4 @lg:px-6">
        <Stepper
          steps={[{ title: "Choose a file" }, { title: "Match columns" }, { title: "Check rows" }, { title: "Done" }]}
          current={step === 3 ? 4 : step}
          // The last step ends where the parts below end.
          className="[&_li:last-child>span:last-child]:pr-0"
          onStepSelect={step === 3 || isLocked ? undefined : (index) => setStep(index as 0 | 1 | 2)}
        />
      </div>

      <div key={step} className={cn("px-4 pt-5 pb-6 transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none @lg:px-6", file && "starting:translate-x-5 starting:opacity-0")}>
        <div className={cn("mb-5", step === 3 && "flex flex-col items-center pt-5 text-center")}>
          {step === 3 && (
            <span className="mb-5 grid size-14 place-items-center rounded-full bg-green-soft">
              <Check className="size-6 text-green-ink" />
            </span>
          )}
          <h2 ref={heading} tabIndex={-1} className="text-lg font-semibold outline-none">
            {titles[step]}
          </h2>
          {step > 0 && file && (
            <p className="mt-1 text-sm text-pretty wrap-anywhere text-muted-foreground tabular-nums">
              {step === 1 && `${file.name} has ${write(body.length)} ${body.length === 1 ? "row" : "rows"} and ${names.length} columns.`}
              {step === 2 && (rest ? `${amount(ready.length)} ${ready.length === 1 ? "is" : "are"} ready. ${toFix ? "Rows that are not fixed stay out." : `${write(rest)} left out.`}` : `All ${write(body.length)} rows can go in.`)}
              {step === 3 && (rest ? `${write(rest)} ${rest === 1 ? "row was" : "rows were"} left out. Download ${rest === 1 ? "it, fix it" : "them, fix them"}, and import only that file.` : "Nothing was left out.")}
            </p>
          )}
        </div>

        {step === 0 && (
          <ImportFile
            file={file}
            fields={fields}
            name={many}
            sampleFile={sampleFile}
            onFile={(next) => {
              setStatus("open");
              setFile(next);
              readColumns(next, true);
              setStep(1);
            }}
          />
        )}

        {step === 1 && file && (
          <>
            <ImportColumns
              fields={fields}
              names={names}
              rows={body}
              matches={matches}
              onChange={(next) => {
                setMatches(next);
                setMissing("");
              }}
              hasNames={hasNames}
              onHasNamesChange={(next) => readColumns(file, next)}
            />
            <p role="alert" className="mt-4 text-sm text-destructive empty:hidden">
              {missing}
            </p>
          </>
        )}

        {step === 2 && (
          <div inert={isLocked} className={cn("transition-opacity", isLocked && "opacity-50")}>
            {suspect && (
              <p className="mb-5 rounded-lg bg-yellow-soft px-4 py-3 text-sm text-yellow-ink">
                Nearly every {suspect.label.toLowerCase()} is wrong. <TextButton onClick={() => setStep(1)}>Check its column</TextButton>
              </p>
            )}
            {(toFix > 0 || leftOut.size > 0 || Object.keys(edits).length > 0) && (
              <ImportFix
                fields={fields}
                rows={rows}
                original={original}
                problems={problems}
                edits={edits}
                leftOut={leftOut}
                onEdit={(changes) => setEdits((old) => ({ ...old, ...changes }))}
                onLeaveOut={(number, isOut) => setLeftOut((old) => new Set(isOut ? [...old, number] : [...old].filter((one) => one !== number)))}
                onFinished={() => button.current?.focus()}
              />
            )}
          </div>
        )}
        {status === "failed" && step === 2 && (
          <Alert type="error" title={saved ? `${amount(saved)} are in. Then the connection was lost.` : "The connection was lost. Nothing was imported."} className="mt-5" />
        )}

        {step === 3 && (
          <div className="flex flex-wrap justify-center gap-2 pb-5">
            {rest > 0 && (
              <Button variant="secondary" onClick={saveLeftOut}>
                Download {rest === 1 ? "this row" : `these ${write(rest)} rows`}
              </Button>
            )}
            <Button variant={rest ? "ghost" : "secondary"} onClick={startOver}>
              Import another file
            </Button>
          </div>
        )}
      </div>

      {step < 3 && file && (
        <div className="flex min-h-17 items-center justify-between gap-3 border-t px-4 py-4 @lg:px-6">
          {isBusy ? (
            <Progress label="Importing" value={saved} max={ready.length} valueText={`${write(saved)} of ${write(ready.length)}`} />
          ) : (
            <>
              {step > 0 && !isLocked && (
                <Button variant="ghost" className="-ml-3" onClick={() => setStep((step - 1) as 0 | 1)}>
                  Back
                </Button>
              )}
              <Button ref={button} className="ml-auto" disabled={step === 2 && !ready.length} onClick={step === 0 ? () => setStep(1) : step === 1 ? checkColumns : importRows}>
                {step < 2 ? "Next" : status === "failed" ? "Try again" : `Import ${amount(ready.length)}`}
              </Button>
            </>
          )}
        </div>
      )}
      <span role="status" className="sr-only">
        {step === 2 && !isBusy && titles[2]}
      </span>
    </Card>
  );
}

/** The names from the first row. Columns without a name get a number. */
function nameColumns(file: ImportedFile | undefined, hasNames: boolean) {
  const width = file?.rows.slice(0, 100).reduce((most, { cells }) => Math.max(most, cells.length), 0) ?? 0;
  return Array.from({ length: width }, (_, column) => (hasNames && file?.rows[0].cells[column]?.trim()) || `Column ${column + 1}`);
}
