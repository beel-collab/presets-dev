import { Avatar } from "@/components/presets/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/presets/tabs";

const done = [
  { name: "Sam Ortiz", text: "merged the new sign-in", when: "10 min" },
  { name: "Paige Nash", text: "added two photos", when: "1 h" },
  { name: "Lena Hoff", text: "moved the launch to Friday", when: "3 h" },
];

export default function TabsBasic() {
  return (
    <Tabs defaultValue="activity" className="max-w-sm">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="files">Files</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="min-h-32">
        The project is on track for Friday.
      </TabsContent>
      <TabsContent value="activity" className="min-h-32">
        <ul className="grid gap-3">
          {done.map(({ name, text, when }) => (
            <li key={name} className="flex items-center gap-2.5">
              <Avatar name={name} size="sm" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">
                <span className="font-medium">{name.split(" ")[0]}</span> {text}
              </span>
              <span className="text-xs text-muted-foreground">{when}</span>
            </li>
          ))}
        </ul>
      </TabsContent>
      <TabsContent value="files" className="min-h-32">
        2 files were added this week.
      </TabsContent>
    </Tabs>
  );
}
