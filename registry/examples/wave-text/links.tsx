import { WaveText } from "@/components/presets/wave-text";

export default function WaveTextLinks() {
  return (
    <nav aria-label="Main" className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-xl font-medium">
      {["Product", "Docs", "Pricing", "Contact"].map((name) => (
        <a key={name} href={`#${name.toLowerCase()}`} className="rounded-md px-2 py-1 outline-ring focus-visible:outline-2">
          <WaveText>{name}</WaveText>
        </a>
      ))}
    </nav>
  );
}
