"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { LineChart } from "@/components/presets/line-chart";
import { Skeleton, SkeletonSwap, SkeletonText } from "@/components/presets/skeleton";
import { StatCard } from "@/components/presets/stat-card";

const stats = [
  { label: "Orders", value: "1,284", change: 6.1 },
  { label: "Refunds", value: "18", change: -2, lessIsBetter: true },
  { label: "Open carts", value: "302", change: 1.4 },
];
const orders = [310, 280, 340, 420, 390, 510, 480].map((value, index) => ({ label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index], value }));

export default function SkeletonPieces() {
  // How many parts have arrived. Replace it with the state of your own requests.
  const [ready, setReady] = useState(3);
  useEffect(() => {
    if (ready === 3) return;
    const timer = setTimeout(() => setReady(ready + 1), [900, 700, 1100][ready]);
    return () => clearTimeout(timer);
  }, [ready]);

  return (
    <div className="@container w-full max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-semibold">This week</h3>
        <Button variant="secondary" size="sm" disabled={ready < 3} focusableWhenDisabled onClick={() => setReady(0)}>
          Load again
        </Button>
      </div>
      <div className="mt-4 grid gap-3 @xl:grid-cols-3">
        {stats.map((stat, index) => (
          <SkeletonSwap
            key={stat.label}
            loading={ready < 1 + Number(index === 1)}
            skeleton={
              <Card className="gap-3 p-4">
                <SkeletonText className="w-20 text-sm" />
                <Skeleton className="h-7.5 w-24" />
                <SkeletonText className="w-14 text-sm" />
              </Card>
            }
          >
            <StatCard {...stat} />
          </SkeletonSwap>
        ))}
      </div>
      <SkeletonSwap
        className="mt-3"
        loading={ready < 3}
        skeleton={
          <Card className="p-4">
            {/* As high as the chart, with the lines of its scale. */}
            <div className="flex h-64 flex-col justify-between py-2">
              {[1, 2, 3, 4, 5].map((line) => (
                <div key={line} className="flex items-center gap-3">
                  <Skeleton className="h-2.5 w-6 rounded-sm" />
                  <Skeleton className="h-px flex-1" />
                </div>
              ))}
            </div>
          </Card>
        }
      >
        <Card className="p-4">
          <LineChart label="Orders by day" data={orders} />
        </Card>
      </SkeletonSwap>
    </div>
  );
}
