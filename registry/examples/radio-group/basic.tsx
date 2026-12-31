import { Radio, RadioGroup, RadioGroupLabel } from "@/components/presets/radio-group";

const machines = [
  { value: "small", name: "Small", size: "2 cores, 4 GB", price: "Free" },
  { value: "medium", name: "Medium", size: "4 cores, 16 GB", price: "$2 an hour" },
  { value: "large", name: "Large", size: "16 cores, 64 GB", price: "$8 an hour" },
];

export default function RadioGroupBasic() {
  return (
    <RadioGroup name="machine" defaultValue="medium" className="w-full max-w-md items-stretch gap-0 rounded-xl border border-transparent bg-card shadow-(--shadow-box) px-4 pt-4 pb-1">
      <RadioGroupLabel className="pb-2 text-base font-semibold">Build machine</RadioGroupLabel>
      {machines.map(({ value, name, size, price }) => (
        <label key={value} className="flex cursor-pointer items-center gap-3.5 border-t py-3.5 text-sm">
          <Radio value={value} />
          <span className="min-w-0 flex-1">
            <span className="block font-medium">{name}</span>
            <span className="mt-0.5 block text-muted-foreground">{size}</span>
          </span>
          <span className="tabular-nums">{price}</span>
        </label>
      ))}
    </RadioGroup>
  );
}
