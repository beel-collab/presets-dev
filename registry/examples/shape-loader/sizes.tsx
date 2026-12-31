import { ShapeLoader } from "@/components/presets/shape-loader";

export default function ShapeLoaderSizes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <ShapeLoader className="size-8" />
      <ShapeLoader className="size-12 text-chart-1" />
      <ShapeLoader className="size-16 text-chart-6" />
      <ShapeLoader className="size-24 text-chart-5" />
    </div>
  );
}
