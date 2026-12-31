import { Kbd } from "@/components/presets/kbd";

export default function KbdLarge() {
  return (
    <div className="grid justify-items-center gap-4 text-center">
      <Kbd keys="mod+shift+p" size="lg" live />
      <p className="text-sm text-muted-foreground">Press these keys to open the command menu.</p>
    </div>
  );
}
