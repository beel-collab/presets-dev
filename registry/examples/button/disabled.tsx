import { Button } from "@/components/presets/button";

export default function ButtonDisabled() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button disabled>Save changes</Button>
      <Button variant="secondary" disabled>
        Preview
      </Button>
    </div>
  );
}
