import { Cta } from "@/components/presets/cta";
import { photos } from "@/registry/examples/cover-flow/photos";

export default function CtaSplit() {
  return (
    <Cta
      layout="split"
      title="Your next release, without the late night"
      text="Connect your repository today. The first plan is ready before your next meeting."
      action={{ label: "Start for free", href: "#pricing" }}
      second={{ label: "Talk to us", href: "#contact" }}
      picture={<img src={photos.lake(960, 900)} alt="A turquoise lake between dark trees and steep mountains" />}
    />
  );
}
