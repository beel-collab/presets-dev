import type { ComponentDocs } from "./types";

export const settingsSearch: ComponentDocs = {
  name: "settings-search",
  whenToUse: ["The settings of an app with more than about ten settings, on several pages."],
  whenNotToUse: [
    "A few settings on one page. People see them all, so a search only takes space.",
    "Searching for pages, people or actions in the whole app. Use the command menu.",
  ],
  examples: [
    {
      title: "Settings search",
      description: "Search for “dark mode”, “font” or “printer”. People find a setting without knowing its name.",
      file: "examples/settings-search/basic.tsx",
    },
    {
      title: "Opened with a search",
      description: "Each result says its page and what it is set to now.",
      file: "examples/settings-search/found.tsx",
    },
  ],
  parts: [
    {
      name: "SettingsSearch",
      props: [
        { name: "pages", type: "SettingsPage[]", description: "The pages and their settings. Each setting is a switch, a choice or a link, and has keywords for the search. A page can have an icon and a description. The types are in settings-search-pages.ts." },
        { name: "values", type: "Record<string, string | boolean>", description: "Leave it out while you load. What each setting is now, by its id." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes in place of the values, also when values is missing. The search already works." },
        { name: "defaultSearch", type: "string", description: "Starts with this search, such as the word in a link from your help pages." },
        { name: "onSave", type: "(id: string, value: string | boolean) => Promise<unknown>", description: "Called with each change. Throw an error when it did not work, and the setting goes back to what was saved last." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up and Down", action: "Move through the results while the focus stays in the search." },
    { keys: "Enter", action: "Goes to the setting. The focus is then on its switch, choice or link." },
    { keys: "Escape", action: "Clears the search." },
  ],
  accessibility: [
    "The number of results is read out while people type.",
    "Each result says its name, its page and what it is set to.",
    "After choosing a result, the focus is on the setting itself, so it can be changed at once.",
    "A setting that did not save goes back, and says so in its own row.",
  ],
  aiNotes: [
    "Keep your pages in a file of your own, load values from your server, and save each change there in onSave.",
    "Write good keywords. Use the words people would type, such as “dark mode night” for Theme. Without them the search only knows names, pages and descriptions.",
    "Every setting id must be unique across all pages, and needs an entry in values, unless it is a link.",
    "Up to three short choices stand side by side, and more open as a list. Keep the labels short.",
    "The block only saves. A setting such as Theme does nothing by itself: read the saved value where it is used.",
    "A setting that deletes something is a link to a page of its own. Ask again there before an account is deleted.",
    "The open page is not in the address. If you need that, keep page in your router instead of in useState.",
  ],
  related: ["command-menu", "notification-settings", "profile-page", "security-settings"],
};
