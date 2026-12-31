import { Features } from "@/components/presets/features";

export default function FeaturesPhotos() {
  return (
    <Features
      title="What you get with every piece"
      features={[
        { title: "Clay from one valley", description: "It is the reason our white is a little warm.", picture: <img src="/photos/ringWhiteShelf-1200x1500.webp" alt="A white vase on a shelf" /> },
        { title: "Made to be used", description: "Dishwasher, oven and small children are fine.", picture: <img src="/photos/cupSandRow-1200x1500.webp" alt="Sand colored cups in a row" /> },
        { title: "Broken? We mend it", description: "Send us the parts, and we put them together again." },
        { title: "Packed without plastic", description: "Paper and straw, both for your garden." },
        { title: "30 days to try", description: "Send it back when it does not fit your table." },
      ]}
    />
  );
}
