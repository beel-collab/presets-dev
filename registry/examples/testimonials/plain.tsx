import { Testimonials } from "@/components/presets/testimonials";
import { teamQuotes } from "./sample";

export default function TestimonialsPlain() {
  return <Testimonials color="orange" title="What teams say after the first month" testimonials={teamQuotes} />;
}
