import { TimeDial } from "@/components/presets/time-dial";

const cities = [
  { name: "Lisbon", timeZone: "Europe/Lisbon" },
  { name: "São Paulo", timeZone: "America/Sao_Paulo" },
  { name: "Berlin", timeZone: "Europe/Berlin", hours: { start: "08:00", end: "16:30" } },
  { name: "Bengaluru", timeZone: "Asia/Kolkata", hours: { start: "10:00", end: "18:30" } },
];

export default function TimeDialBasic() {
  return (
    <div className="w-full max-w-2xl rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4 sm:p-5">
      <TimeDial cities={cities} defaultValue="2027-03-15T12:45:00Z" />
    </div>
  );
}
