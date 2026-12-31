"use client";

import { TwoFactorSetup } from "@/components/presets/two-factor-setup";

// Stands in for your server. Any code is right here, and 000000 shows a wrong one.
async function confirm(code: string) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (code === "000000") return null;
  return ["k4mf-9xw2", "7tqh-c3vn", "p8ra-6wzk", "2hyd-m5tj", "w9gc-4bxe", "q3nv-8kfa", "x6tm-2rhp", "5jzd-w7cy"];
}

export default function TwoFactorSetupBasic() {
  // Sample content. Your server makes a new key for each person.
  return <TwoFactorSetup secret="JBSWY3DPEHPK3PXPKRSXG5DLMV4Q2MZT" account="lena@presets.example" issuer="Presets" onConfirm={confirm} backHref="#security-settings" />;
}
