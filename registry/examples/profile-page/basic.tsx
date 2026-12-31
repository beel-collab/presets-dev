"use client";

import { type Profile, ProfilePage } from "@/components/presets/profile-page";

// Sample content.
const profile: Profile = { name: "Lena Hoff", role: "Engineering lead", email: "lena@presets.example", phone: "+4915155502118", language: "en" };

const languages = [
  { value: "de", label: "Deutsch" },
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "pt", label: "Português" },
  { value: "tr", label: "Türkçe" },
  { value: "ja", label: "日本語" },
];

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

// Stands in for your server. One email address shows how a problem with a field looks.
async function save({ email }: Profile) {
  await wait(900);
  if (email === "owen@presets.example") return { email: "Someone else uses this email." };
}
async function upload(file: File, { signal, onProgress }: { signal: AbortSignal; onProgress: (share: number) => void }) {
  for (const share of [0.3, 0.7, 1]) {
    await wait(200);
    signal.throwIfAborted();
    onProgress(share);
  }
  return URL.createObjectURL(file);
}

export default function ProfilePageBasic() {
  return <ProfilePage profile={profile} languages={languages} onSave={save} onUploadPhoto={upload} onPhotoChange={() => wait(300)} />;
}
