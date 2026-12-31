import { Avatar } from "@/components/presets/avatar";
import { Card, CardContent } from "@/components/presets/card";
import { Spoiler } from "@/components/presets/spoiler";
import { photos } from "@/registry/examples/cover-flow/photos";

export default function SpoilerBasic() {
  return (
    <Card className="w-full max-w-lg">
      <CardContent className="grid grid-cols-1 gap-4">
        <div className="flex items-center gap-3">
          <Avatar name="Paige Nash" />
          <div>
            <h3 className="font-semibold">Release 5.0 has a name</h3>
            <p className="text-sm text-muted-foreground">Paige Nash, to the whole team</p>
          </div>
        </div>
        <p className="leading-7">
          You sent in 54 names, and 212 people voted. The winner is{" "}
          <Spoiler label="Show the name">Aurora, after the lights we saw in our team week</Spoiler>. The cover is ready too. If you want to guess first, do not open it yet.
        </p>
        <Spoiler block label="Show the cover">
          <img src={photos.aurora(960, 540)} alt="Green northern lights over snowy mountains and still water" className="aspect-video w-full object-cover" />
        </Spoiler>
      </CardContent>
    </Card>
  );
}
