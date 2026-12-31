"use client";

import { Analytics } from "@/components/presets/analytics";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { firstReport, links, loadReport } from "./sample";

export default function AnalyticsBasic() {
  return (
    <Analytics
      site="Presets"
      newestDay="2026-12-20"
      load={loadReport}
      first={firstReport}
      logo={<PresetsLogo />}
      links={links}
      current="#analytics"
      user={{ name: "Lena Hoff", email: "lena@presets.example" }}
      // Stands in for your server.
      onSignOut={() => new Promise((resolve) => setTimeout(resolve, 400))}
    />
  );
}
