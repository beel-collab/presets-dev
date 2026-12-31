import { Testimonials } from "@/components/presets/testimonials";
import { customerQuotes } from "./sample";

export default function TestimonialsBasic() {
  return <Testimonials color="orange" title="What teams say after the first month" testimonials={customerQuotes} />;
}
