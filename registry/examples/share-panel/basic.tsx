"use client";

import { SharePanel } from "@/components/presets/share-panel";

// Replace with a call to your server. When it fails, the change goes back.
const save = () => new Promise((resolve) => setTimeout(resolve, 500));

export default function SharePanelBasic() {
  return (
    <section aria-label="Share" className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <h2 className="mb-4 font-medium">
        Share “Roadmap 2027”
      </h2>
      <SharePanel
        link="https://presets.example/docs/roadmap-2027"
        people={[
          { name: "Lena Hoff", email: "lena@presets.example", role: "edit", owner: true, you: true },
          { name: "Owen Adams", email: "owen@presets.example", role: "edit" },
          { name: "Holly Shaw", email: "holly@shaw.example", role: "comment" },
          { email: "sam@presets.example", role: "view" },
        ]}
        onChange={save}
      />
    </section>
  );
}
