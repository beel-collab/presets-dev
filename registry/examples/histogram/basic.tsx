"use client";

import { useState } from "react";
import { Card, CardDescription, CardTitle } from "@/components/presets/card";
import { Histogram } from "@/components/presets/histogram";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { rents } from "./sample";

const rent = 1480;

export default function HistogramBasic() {
  const [rooms, setRooms] = useState<keyof typeof rents>("two");

  return (
    <Card className="w-full max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <CardTitle>Is your rent fair?</CardTitle>
          <CardDescription className="mt-1.5">{`${rents[rooms].length} homes for rent near you`}</CardDescription>
        </div>
        <SegmentedControl
          aria-label="Rooms"
          value={rooms}
          onValueChange={setRooms}
          options={[
            { value: "one", label: "1 room" },
            { value: "two", label: "2 rooms" },
            { value: "three", label: "3 rooms" },
          ]}
        />
      </div>
      <Histogram
        label="Homes by monthly rent"
        data={rents[rooms]}
        names={{ value: "Rent per month", count: "homes" }}
        mark={{ value: rent, label: "You pay" }}
        step={100}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        className="h-80"
      />
    </Card>
  );
}
