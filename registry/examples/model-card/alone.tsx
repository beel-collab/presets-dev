import { Button } from "@/components/presets/button";
import { ModelCard } from "@/components/presets/model-card";
import { models } from "./sample";

export default function ModelCardAlone() {
  return (
    <div className="grid w-full gap-4 md:grid-cols-2 lg:grid-cols-3">
      {models.map((model) => (
        <ModelCard key={model.id} model={model}>
          <Button variant="secondary" className="w-full">
            Try {model.name}
          </Button>
        </ModelCard>
      ))}
    </div>
  );
}
