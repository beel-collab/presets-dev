"use client";

import { SecuritySettings } from "@/components/presets/security-settings";
import type { Device } from "@/components/presets/security-settings-devices";

// Sample content.
const devices: Device[] = [
  { id: "1", kind: "laptop", name: "Work laptop", place: "Berlin", seen: "now", current: true },
  { id: "2", kind: "phone", name: "Lena’s phone", place: "Berlin", seen: "20 min ago" },
  { id: "3", kind: "laptop", name: "Unknown laptop", place: "Porto", seen: "yesterday", isNew: true },
  { id: "4", kind: "tablet", name: "Studio tablet", place: "Hamburg", seen: "3 weeks ago" },
];

// Stands in for your server. It takes a moment and always works.
const wait = () => new Promise((resolve) => setTimeout(resolve, 700));
async function changePassword() {
  await wait();
  return true;
}

export default function SecuritySettingsBasic() {
  return (
    <SecuritySettings
      email="lena@presets.example"
      passwordChanged="9 months ago"
      recoveryCodes={8}
      devices={devices}
      onChangePassword={changePassword}
      onTurnOffTwoStep={wait}
      onSignOut={wait}
      setUpHref="#two-factor-setup"
      recoveryCodesHref="#recovery-codes"
    />
  );
}
