import { buttonVariants } from "@/components/presets/button-variants";

export default function ButtonLink() {
  return (
    <a href="https://react.dev" className={buttonVariants({ variant: "secondary" })}>
      Read the React docs
    </a>
  );
}
