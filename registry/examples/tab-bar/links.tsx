import { TabBar } from "@/components/presets/tab-bar";
import { icons } from "./sample";

// In your app, value comes from the router. The bar stands at the lower edge with "fixed inset-x-4 bottom-4 mx-auto".
export default function TabBarLinks() {
  return (
    <TabBar
      aria-label="Main"
      value="projects"
      items={[
        { value: "home", label: "Home", icon: icons.home, href: "#home" },
        { value: "projects", label: "Projects", icon: icons.projects, href: "#projects" },
        { value: "me", label: "Me", icon: icons.me, href: "#me" },
      ]}
    />
  );
}
