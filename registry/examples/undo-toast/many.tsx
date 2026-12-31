"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { UndoToast } from "@/components/presets/undo-toast";

export default function UndoToastMany() {
  const [archived, setArchived] = useState(false);
  const [item, setItem] = useState<{ id: string; message: string } | null>(null);

  return (
    <>
      <Button
        variant="secondary"
        disabled={archived}
        focusableWhenDisabled
        onClick={() => {
          setArchived(true);
          setItem({ id: "archive-12", message: "12 projects archived" });
        }}
      >
        {archived ? "Archived" : "Archive 12 projects"}
      </Button>
      <UndoToast
        item={item}
        duration={15_000}
        onUndo={() => {
          setArchived(false);
          setItem(null);
        }}
        onClose={() => setItem(null)}
      />
    </>
  );
}
