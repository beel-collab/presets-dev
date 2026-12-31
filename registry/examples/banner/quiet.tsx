"use client";

import { useState } from "react";
import { Banner } from "@/components/presets/banner";
import { Button } from "@/components/presets/button";

export default function BannerQuiet() {
  const [open, setOpen] = useState(true);
  return (
    <div className="w-full">
      <Banner
        aria-label="Maintenance"
        open={open}
        // Save it here, so it stays closed after a reload.
        onOpenChange={setOpen}
        className="rounded-lg bg-blue-soft text-blue-ink"
        messages={[{ id: "maintenance", text: "Presets is read-only on Sunday from 6 to 7 AM.", link: { label: "Details", href: "#details" } }]}
      />
      <div className="grid h-40 place-items-center">
        <Button variant="secondary" size="sm" disabled={open} focusableWhenDisabled onClick={() => setOpen(true)}>
          Show it again
        </Button>
      </div>
    </div>
  );
}
