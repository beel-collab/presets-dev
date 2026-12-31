"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Card, CardContent } from "@/components/presets/card";
import { Detail, DetailsList } from "@/components/presets/details-list";
import { InlineEdit } from "@/components/presets/inline-edit";

const link = "underline decoration-muted-foreground/40 underline-offset-4 outline-ring hover:decoration-foreground focus-visible:outline-2";

export default function DetailsListBasic() {
  const [note, setNote] = useState("Best time to call is before 10 AM.");
  const [taxNumber, setTaxNumber] = useState("");

  // Stands in for your server.
  const save = (set: (next: string) => void) => async (next: string) => {
    await new Promise((done) => setTimeout(done, 600));
    set(next);
  };

  return (
    <Card className="w-full max-w-xl">
      <CardContent className="grid grid-cols-1 gap-6">
        <div className="flex items-center gap-3">
          <Avatar name="Alice Osborn" className="size-11" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold">Alice Osborn</h3>
            <p className="text-sm text-muted-foreground">
              <span className="max-sm:hidden">Customer since</span>
              <span className="sm:hidden">Since</span> March 2023
            </p>
          </div>
          <Badge variant="green" sign="check">
            Paid up
          </Badge>
        </div>
        <DetailsList>
          <Detail label="Email" copy="alice@osborn.example">
            <a href="mailto:alice@osborn.example" className={link}>
              alice@osborn.example
            </a>
          </Detail>
          <Detail label="Phone" copy="+49 30 5550 0134">
            +49 30 5550 0134
          </Detail>
          <Detail label="Billing address" copy={"Osborn Logistics\nLindenhof 12, floor 2\n10437 Berlin"}>
            Osborn Logistics
            <br />
            Lindenhof 12, floor 2
            <br />
            10437 Berlin
          </Detail>
          <Detail label="Tax number">
            <InlineEdit label="Tax number" value={taxNumber} onSave={save(setTaxNumber)} placeholder="Add a tax number" />
          </Detail>
          <Detail label="Note for support">
            <InlineEdit label="Note for support" value={note} onSave={save(setNote)} placeholder="Add a note" multiline />
          </Detail>
        </DetailsList>
      </CardContent>
    </Card>
  );
}
