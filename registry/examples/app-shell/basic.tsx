"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/presets/app-shell";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { BarChart } from "@/components/presets/bar-chart";
import { Button } from "@/components/presets/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/presets/card";
import { List, ListItem } from "@/components/presets/list";
import { Progress } from "@/components/presets/progress";
import { SearchField } from "@/components/presets/search-field";
import { StatCard } from "@/components/presets/stat-card";
import { AppLogo } from "@/registry/examples/logos/app-logo";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { builds, pages } from "./sample";

/** Three numbers fit beside each other on a phone. */
const small = "max-sm:gap-2 max-sm:p-3 max-sm:*:text-xs max-sm:[&>div>p]:text-xl";

function Side({ current }: { current: string }) {
  return (
    <>
      <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto">
        <ul className="grid gap-0.5">
          {pages.map(({ href, label, icon, count }) => (
            <li key={href}>
              <a
                href={href}
                aria-current={href === current ? "page" : undefined}
                className="flex h-9 items-center gap-3 rounded-lg px-3 text-sm text-foreground/80 outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current=page]:bg-secondary aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
              >
                <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={icon} />
                </svg>
                <span className="flex-1">{label}</span>
                {count && <span className="text-xs font-medium text-muted-foreground tabular-nums">{count}</span>}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="rounded-xl bg-muted p-4 text-sm">
        <Progress label="Minutes" value={824} max={1000} valueText="824 of 1,000" />
        <p className="mt-2.5 text-xs text-muted-foreground">Starts again on January 1</p>
      </div>
      <div className="flex items-center gap-3 px-2 pt-1 pb-1.5 text-sm">
        <Avatar name="Lena Hoff" aria-hidden="true" />
        <p className="min-w-0 flex-1 truncate">
          <span className="block font-medium">Lena Hoff</span>
          <span className="text-xs text-muted-foreground">Presets, Team plan</span>
        </p>
      </div>
    </>
  );
}

export default function AppShellBasic() {
  const [current, setCurrent] = useState("#projects");
  const page = pages.find(({ href }) => href === current)!;

  // Your app takes the open page from its router.
  useEffect(() => {
    const read = () => pages.some(({ href }) => href === location.hash) && setCurrent(location.hash);
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  return (
    <AppShell
      brand={<PresetsLogo />}
      side={<Side current={current} />}
      top={
        <>
          <SearchField aria-label="Search" placeholder="Search projects and logs" className="hidden max-w-xs @4xl:block" />
          <Button size="sm">{page.action}</Button>
        </>
      }
    >
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 p-4 @4xl:p-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{page.label}</h1>
          <p className="mt-1.5 text-muted-foreground">{page.text}</p>
        </div>
        {current === "#projects" && (
          <>
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <StatCard label="Builds" value="126" change={12} period="this week" className={small} />
              <StatCard label="Build time" value="1:48" change={-9} lessIsBetter period="this week" className={small} />
              <StatCard label="Failed" value="4" change={-33} lessIsBetter period="this week" className={small} />
            </div>
            <Card>
              <CardHeader>
                <CardTitle as="h2">Builds this week</CardTitle>
              </CardHeader>
              <CardContent>
                <BarChart label="Builds this week" data={builds} className="h-44" />
              </CardContent>
            </Card>
          </>
        )}
        <List label={page.label}>
          {page.rows.map(({ title, detail, state, tint, person, app }) => (
            <ListItem
              key={title}
              title={title}
              description={detail}
              start={app ? <AppLogo app={app} className="size-6" /> : person && <Avatar name={person} aria-hidden="true" />}
              end={<Badge variant={tint}>{state}</Badge>}
            />
          ))}
        </List>
      </div>
    </AppShell>
  );
}
