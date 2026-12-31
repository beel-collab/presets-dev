"use client";

import { Button } from "@/components/presets/button";
import { toast } from "@/components/presets/toast";

// The messages show up in <Toaster />, which you add once, in the root layout.
export default function ToastBasic() {
  return <Button onClick={() => toast("Changes saved", { type: "success", description: "Your team sees them right away." })}>Save changes</Button>;
}
