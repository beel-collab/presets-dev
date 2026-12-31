"use client";

import { useEffect, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Card } from "@/components/presets/card";
import { SidebarLayout } from "@/components/presets/sidebar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { bottomLinks, deployments, links, user } from "./sample";

const tint = { Building: "blue", "Needs review": "yellow", Live: "green", Failed: "destructive" } as const;
/** Minutes and seconds, such as 1:19. */
const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const accountLinks = [
  { label: "Profile", href: "#profile" },
  { label: "Billing", href: "#billing" },
];

// Stands in for your server.
const signOut = () => new Promise((resolve) => setTimeout(resolve, 600));

export default function SidebarBasic() {
  const [current, setCurrent] = useState("#deployments");

  // Your app takes the open page from its router.
  useEffect(() => {
    const read = () => {
      if ([...links, ...bottomLinks].some(({ href }) => href === location.hash)) setCurrent(location.hash);
    };
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  const open = [...links, ...bottomLinks].find(({ href }) => href === current);

  return (
    <SidebarLayout current={current} company="Presets" logo={<PresetsLogo />} links={links} bottomLinks={bottomLinks} user={user} accountLinks={accountLinks} onSignOut={signOut}>
      <div className="p-4 @4xl:p-6">
        {current === "#deployments" ? (
          <Deployments />
        ) : (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">{open?.label}</h1>
            <p className="mt-1 text-muted-foreground">Your page goes here.</p>
          </>
        )}
      </div>
    </SidebarLayout>
  );
}

function Deployments() {
  const count = (wanted: string) => deployments.filter(({ state }) => state === wanted).length;
  const numbers = [
    ["Live today", count("Live")],
    ["Needs review", count("Needs review")],
    ["Build time", time(Math.round(deployments.reduce((sum, { seconds }) => sum + seconds, 0) / deployments.length))],
  ];

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Deployments</h1>
      <p className="mt-1 text-muted-foreground">Everything that your team and its agents built today.</p>
      <Card className="mt-6 grid grid-cols-3 gap-0 divide-x p-0 rtl:divide-x-reverse">
        {numbers.map(([label, value]) => (
          <dl key={label} className="flex flex-col justify-between px-3 py-4 @4xl:px-5 @4xl:py-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums @4xl:text-3xl">{value}</dd>
          </dl>
        ))}
      </Card>
      <Card className="mt-4 overflow-hidden p-0">
        <Table label="Deployments" className="text-sm">
          <TableHeader>
            <TableRow>
              <TableHead className="@4xl:first:pl-5">Change</TableHead>
              <TableHead className="hidden @2xl:table-cell">Branch</TableHead>
              <TableHead>Status</TableHead>
              <TableHead align="end" className="hidden @2xl:table-cell @4xl:last:pr-5">Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deployments.map(({ id, title, project, by, logo, branch, state, seconds }) => (
              <TableRow key={id}>
                <TableCell className="h-18 w-full max-w-0 @4xl:first:pl-5">
                  <div className="flex items-center gap-3">
                    {logo ? (
                      <span aria-hidden="true" className="hidden size-9 shrink-0 place-items-center rounded-full border bg-card *:size-4.5 @md:grid">
                        {logo}
                      </span>
                    ) : (
                      <Avatar name={by} aria-hidden="true" className="hidden @md:grid" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-medium">{title}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {by} in {project}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden whitespace-nowrap text-muted-foreground @2xl:table-cell">{branch}</TableCell>
                <TableCell>
                  <Badge variant={tint[state]} className="text-xs whitespace-nowrap">{state}</Badge>
                </TableCell>
                <TableCell align="end" className="hidden tabular-nums @2xl:table-cell @4xl:last:pr-5">{time(seconds)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
