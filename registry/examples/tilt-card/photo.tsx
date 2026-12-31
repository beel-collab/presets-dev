import { TiltCard, TiltLayer } from "@/components/presets/tilt-card";
import { photos } from "@/registry/examples/cover-flow/photos";

export default function TiltCardPhoto() {
  return (
    <TiltCard tilt={8} className="max-w-md rounded-2xl">
      <figure className="relative isolate flex aspect-video flex-col justify-end overflow-hidden rounded-2xl bg-neutral-900 p-5 text-white">
        <TiltLayer depth={-14} className="absolute inset-0 -z-2">
          <img src={photos.aurora(960, 540)} alt="Green northern lights over snowy mountains and still water" className="size-full scale-115 object-cover" />
        </TiltLayer>
        {/* Keeps the words easy to read. It is only as high as the words need. */}
        <div className="absolute inset-x-0 bottom-0 -z-1 h-1/2 bg-linear-to-t from-black/75 to-transparent" />
        <TiltLayer depth={8}>
          <figcaption className="flex items-end justify-between gap-4 text-sm">
            <span>
              <span className="block text-lg leading-tight font-semibold tracking-tight">Northern lights</span>
              <span className="mt-1 block text-white/85">Wallpaper of the week</span>
            </span>
            <span className="text-white/85 tabular-nums">5120 × 2880</span>
          </figcaption>
        </TiltLayer>
      </figure>
    </TiltCard>
  );
}
