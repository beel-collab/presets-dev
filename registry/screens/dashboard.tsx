import type { ReactNode } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Card, CardTitle } from "@/components/presets/card";
import { DashboardInvoices, type DashboardInvoicesProps } from "@/components/presets/dashboard-invoices";
import { DashboardOverview, type DashboardOverviewProps } from "@/components/presets/dashboard-overview";
import { type SidebarFrame, SidebarLayout } from "@/components/presets/sidebar";

export interface DashboardActivity {
  person: string;
  /** For an agent or an app: its logo. */
  icon?: ReactNode;
  /** What they did, after the name, such as "paid INV-1044". */
  text: string;
  /** Such as "12 minutes ago". */
  when: string;
}

function Activity({ activity }: { activity: DashboardActivity[] }) {
  return (
    <Card className="min-w-0 gap-4 p-4">
      <CardTitle as="h2" className="text-sm">
        Activity
      </CardTitle>
      {activity.length === 0 && <p className="text-sm text-muted-foreground">No activity yet.</p>}
      <ul className="space-y-4 text-sm">
        {activity.map(({ person, icon, text, when }, index) => (
          <li key={`${person} ${text} ${index}`} className="flex gap-3">
            {icon ? (
              <span aria-hidden="true" className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border bg-card text-foreground [&_svg]:size-4">{icon}</span>
            ) : (
              <Avatar name={person} size="sm" aria-hidden="true" className="mt-0.5" />
            )}
            <div className="min-w-0">
              <p className="text-pretty text-muted-foreground">
                <span className="font-medium text-foreground">{person}</span> {text}
              </p>
              <p className="text-xs leading-5 text-muted-foreground">{when}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export interface DashboardProps extends SidebarFrame, DashboardOverviewProps, DashboardInvoicesProps {
  /** What people did, newest first. */
  activity: DashboardActivity[];
}

// Each part is its own file. Remove a line to drop a part, or move it to change the order.
export function Dashboard({ company, logo, links, bottomLinks, current, user, accountLinks, onSignOut, ranges, activity, ...invoices }: DashboardProps) {
  const frame = { company, logo, links, bottomLinks, current, user, accountLinks, onSignOut };
  return (
    <SidebarLayout {...frame}>
      <div className="min-h-full bg-muted dark:bg-background">
        <div className="@container mx-auto max-w-7xl p-4 sm:p-6">
          <DashboardOverview ranges={ranges} />
          <div className="mt-4 grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_19rem]">
            <DashboardInvoices {...invoices} />
            <Activity activity={activity} />
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
