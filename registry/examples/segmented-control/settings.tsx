import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { SegmentedControl } from "@/components/presets/segmented-control";

const icon = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const themes = [
  {
    value: "system",
    label: "System",
    icon: (
      <svg {...icon}>
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8" />
      </svg>
    ),
  },
  {
    value: "light",
    label: "Light",
    icon: (
      <svg {...icon}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1" />
      </svg>
    ),
  },
  {
    value: "dark",
    label: "Dark",
    icon: (
      <svg {...icon}>
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
      </svg>
    ),
  },
];

const row = "flex-row items-center justify-between gap-6 px-4 py-3.5";

export default function SegmentedControlSettings() {
  return (
    <div className="w-full max-w-md divide-y rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <Field name="theme" className={row}>
        <FieldLabel>Theme</FieldLabel>
        <SegmentedControl options={themes} defaultValue="system" iconOnly />
      </Field>
      <Field name="density" className={row}>
        <div className="space-y-1.5">
          <FieldLabel>Row height</FieldLabel>
          <FieldDescription>For all tables.</FieldDescription>
        </div>
        <SegmentedControl
          defaultValue="normal"
          options={[
            { value: "small", label: "S" },
            { value: "normal", label: "M" },
            { value: "large", label: "L" },
          ]}
        />
      </Field>
      <Field name="week" className={row}>
        <FieldLabel>Week starts on</FieldLabel>
        <SegmentedControl
          defaultValue="monday"
          options={[
            { value: "sunday", label: "Sun" },
            { value: "monday", label: "Mon" },
          ]}
        />
      </Field>
    </div>
  );
}
