import { Button } from "@/components/presets/button";
import { Kbd } from "@/components/presets/kbd";

export default function KbdInButtons() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button variant="secondary" className="w-56 justify-start pr-2 *:w-full">
        <span className="mr-auto font-normal text-muted-foreground">Search</span>
        <Kbd keys="mod+k" className="text-muted-foreground" />
      </Button>
      <Button className="pr-2.5">
        Send
        <Kbd keys="mod+enter" />
      </Button>
    </div>
  );
}
