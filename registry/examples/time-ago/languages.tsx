"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";
import { TimeAgo, type TimeAgoProps } from "@/components/presets/time-ago";
import { minutes, useOpened } from "./sample";

const languages = [
  ["en-US", "English"],
  ["de-DE", "Deutsch"],
  ["pt-BR", "Português"],
  ["ar-EG", "العربية"],
  ["ja-JP", "日本語"],
];
const lengths: TimeAgoProps["length"][] = ["long", "short", "narrow"];

export default function TimeAgoLanguages() {
  const opened = useOpened();

  return (
    <div className="w-full max-w-xl">
      <Table label="The same moment in five languages">
        <TableHeader>
          <TableRow>
            <TableHead>Language</TableHead>
            {lengths.map((length) => (
              <TableHead key={length} className="capitalize">
                {length}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {languages.map(([locale, name]) => (
            <TableRow key={locale} lang={locale}>
              <TableCell className="text-muted-foreground">{name}</TableCell>
              {lengths.map((length) => (
                <TableCell key={length}>{opened && <TimeAgo date={opened - minutes(5 * 60 + 10)} locale={locale} length={length} />}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
