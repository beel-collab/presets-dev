"use client";

import { Button } from "@/components/presets/button";
import { toast } from "@/components/presets/toast";

export default function ToastError() {
  return (
    <Button
      variant="secondary"
      onClick={() =>
        toast("The report was not sent", {
          type: "error",
          description: "We could not reach the mail server. Try again in a few minutes.",
        })
      }
    >
      Send report
    </Button>
  );
}
