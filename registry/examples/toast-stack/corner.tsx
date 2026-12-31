"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ToastStack, type ToastStackItem } from "@/components/presets/toast-stack";

const titles = ["Backup finished", "Owen Adams joined the project", "The nightly report is ready"];

export default function ToastStackCorner() {
  const [items, setItems] = useState<ToastStackItem[]>([]);
  const [count, setCount] = useState(0);

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => {
          setItems([...items, { id: String(count), title: titles[count % titles.length], tone: "info" }]);
          setCount(count + 1);
        }}
      >
        Add a message
      </Button>
      <ToastStack aria-label="New messages" items={items} onDismiss={(id) => setItems((now) => now.filter((item) => item.id !== id))} onDismissAll={() => setItems([])} />
    </>
  );
}
