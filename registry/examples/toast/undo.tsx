"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { toast } from "@/components/presets/toast";

export default function ToastUndo() {
  const [archived, setArchived] = useState(false);

  function archive() {
    setArchived(true);
    toast("Project archived", { action: { label: "Undo", onClick: () => setArchived(false) } });
  }

  return (
    <Button variant="secondary" onClick={archived ? () => setArchived(false) : archive}>
      {archived ? "Take out of the archive" : "Archive project"}
    </Button>
  );
}
