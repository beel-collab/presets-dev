"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { Detail, DetailsList } from "@/components/presets/details-list";

const answer = { name: "Build server 3", address: "192.0.2.41", version: "4.2.0", seen: "Today, 8:15 AM" };

export default function DetailsListLoading() {
  const [device, setDevice] = useState<typeof answer>();

  // Stands in for your server.
  useEffect(() => {
    if (device) return;
    const timer = setTimeout(() => setDevice(answer), 2500);
    return () => clearTimeout(timer);
  }, [device]);

  return (
    <div className="grid w-full max-w-sm gap-5">
      <DetailsList loading={!device}>
        <Detail label="Name">{device?.name}</Detail>
        <Detail label="Address" copy={device?.address}>
          {device?.address}
        </Detail>
        <Detail label="Version">{device?.version}</Detail>
        <Detail label="Last seen">{device?.seen}</Detail>
      </DetailsList>
      <Button variant="secondary" className="justify-self-start" loading={!device} onClick={() => setDevice(undefined)}>
        Load again
      </Button>
    </div>
  );
}
