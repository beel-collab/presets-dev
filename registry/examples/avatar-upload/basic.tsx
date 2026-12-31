"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { AvatarUpload } from "@/components/presets/avatar-upload";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { photos } from "@/registry/examples/cover-flow/photos";

// Stands in for your server. Replace with your own upload. Send the file, and return the address of the photo on your server.
async function upload(file: File, { signal, onProgress }: { signal: AbortSignal; onProgress: (share: number) => void }) {
  for (let share = 0.1; share < 1; share += 0.15) {
    await new Promise((resolve) => setTimeout(resolve, 160));
    signal.throwIfAborted();
    onProgress(share);
  }
  return `/uploads/${file.size}.jpg`;
}

export default function AvatarUploadBasic() {
  const [photo, setPhoto] = useState<string | null>(null);

  return (
    <Card className="w-full max-w-108">
      <CardHeader>
        <CardTitle>Project picture</CardTitle>
        <CardDescription>Your team sees it in the list of projects.</CardDescription>
      </CardHeader>
      <AvatarUpload startWith={photos.lake(1000, 750)} fallback={<Avatar name="Agent Runner" className="size-full text-3xl" />} upload={upload} value={photo} onValueChange={setPhoto} />
    </Card>
  );
}
