import { ExpandableCard } from "@/components/presets/expandable-card";
import { stories } from "@/registry/examples/expandable-card/sample";

export default function ExpandableCardBasic() {
  return (
    <div className="grid w-full max-w-3xl gap-5 sm:grid-cols-2">
      {stories.map(({ title, note, src, alt, text }) => (
        <ExpandableCard key={title} title={title} note={note} picture={<img src={src} alt={alt} />}>
          {text.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </ExpandableCard>
      ))}
    </div>
  );
}
