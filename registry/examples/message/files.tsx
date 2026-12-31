import { Message } from "@/components/presets/message";

const log = Array.from({ length: 40 }, (_, line) => `10:${String(line + 10)} worker-${(line % 3) + 1} retry ${line + 1}: connection closed by the other side`).join("\n");

export default function MessageFiles() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-8">
      <Message
        from="person"
        text="Which photo fits our sign-in page better?"
        files={[
          { name: "valley.jpg", preview: "/photos/valley-320x320.webp" },
          { name: "house-by-the-sea.jpg", preview: "/photos/house-320x320.webp" },
          { name: "Design of the sign-in page, second version.pdf", size: 2_400_000 },
        ]}
      />
      <Message from="person" text={`What went wrong here?\n\n${log}`} />
    </div>
  );
}
