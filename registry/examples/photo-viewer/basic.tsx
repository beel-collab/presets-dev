import { PhotoViewer, PhotoViewerTrigger } from "@/components/presets/photo-viewer";
import { cn } from "@/lib/utils";
import { pictures } from "./pictures";

const places = ["col-span-2 row-span-2", "", "row-span-2", "", "col-span-2 @lg:col-span-4 @lg:aspect-[3/1]"];

export default function PhotoViewerBasic() {
  return (
    <section className="@container w-full max-w-2xl">
      <h3 className="text-lg font-semibold tracking-tight">Team week in Norway</h3>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">Shared by Owen Adams, 5 pictures</p>
      <PhotoViewer photos={pictures} label="Team week in Norway">
        <div className="grid grid-cols-2 gap-2 @lg:grid-cols-4">
          {pictures.map(({ src }, index) => (
            <PhotoViewerTrigger key={src} index={index} className={cn("aspect-square size-full", places[index])} />
          ))}
        </div>
      </PhotoViewer>
    </section>
  );
}
