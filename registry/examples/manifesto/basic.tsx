import { Manifesto } from "@/components/presets/manifesto";

export default function ManifestoBasic() {
  return (
    <Manifesto
      title="Why leaving is easy"
      text="Your code belongs to you. Run it on our servers, on your own, or somewhere else, and move it in an afternoon. We write down every price before you pay it. When something breaks, we say so first, and then we say why. We never lock a door to keep you here. We want you to stay because it works, not because leaving is hard."
      picture={<img src="/photos/forest-480x480.webp" alt="" />}
      signature="Ines Duarte and Owen Adams, Presets"
    />
  );
}
