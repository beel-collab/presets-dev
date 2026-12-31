import { Switch } from "@/components/presets/switch";

const settings = [
  { id: "mentions", name: "Mentions", about: "Somebody writes your name in a comment.", on: true },
  { id: "tasks", name: "New tasks", about: "Somebody gives you something to do.", on: true },
  { id: "summary", name: "Weekly summary", about: "What your team finished, every Monday at 9.", on: false },
];

export default function SwitchBasic() {
  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) px-4 pt-4 pb-1">
      <h3 className="pb-3 font-semibold">Email me about</h3>
      {settings.map(({ id, name, about, on }) => (
        <label key={id} className="flex cursor-pointer items-center gap-6 border-t py-3.5 text-sm">
          <span className="min-w-0 flex-1">
            <span className="block font-medium">{name}</span>
            <span className="mt-0.5 block text-muted-foreground">{about}</span>
          </span>
          <Switch name={id} defaultChecked={on} />
        </label>
      ))}
    </div>
  );
}
