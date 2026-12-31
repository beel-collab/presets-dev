"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { ToastStack, type ToastStackItem } from "@/components/presets/toast-stack";

const news: ToastStackItem[] = [
  { id: "invoice", title: "Invoice 2041 was paid", description: "$1,280.00 from Lumen Labs", tone: "success" },
  { id: "space", title: "Storage is almost full", description: "2 GB of 50 GB are left.", tone: "warning", action: { label: "Upgrade", onClick: () => {} } },
  { id: "import", title: "3 contacts not imported", description: "Their emails are not complete.", tone: "error", action: { label: "Review", onClick: () => {} } },
  { id: "lena", title: "Lena Hoff shared a plan", description: "Launch week, with you and Owen", icon: <Avatar name="Lena Hoff" aria-hidden="true" /> },
  { id: "export", title: "Your export is ready", description: "orders-march.csv, 4,120 rows", tone: "info", action: { label: "Download", onClick: () => {} } },
];

export default function ToastStackBasic() {
  const [items, setItems] = useState(news.slice(0, 4));
  const next = news.find(({ id }) => !items.some((item) => item.id === id));

  return (
    <div className="flex h-96 w-full max-w-sm flex-col items-center justify-end gap-8">
      {/* Without "relative" it stands in the corner of the screen. */}
      <ToastStack
        className="relative end-0 bottom-0 z-1 max-w-full"
        items={items}
        onDismiss={(id) => setItems((now) => now.filter((item) => item.id !== id))}
        onDismissAll={() => setItems([])}
      />
      <Button variant="secondary" disabled={!next} focusableWhenDisabled onClick={() => next && setItems([...items, next])}>
        New message
      </Button>
    </div>
  );
}
