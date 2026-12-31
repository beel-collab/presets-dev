export interface Setting {
  id: string;
  name: string;
  description?: string;
  /** Other words people may search for, with spaces between them. */
  keywords?: string;
  /** On or off, one of a few choices, or a link to a page of its own. */
  type: "switch" | "choice" | "link";
  /** Up to three short choices stand side by side. More are in a list that opens. */
  choices?: { value: string; label: string }[];
  link?: { href: string; label: string };
}

export interface SettingsPage {
  name: string;
  /** One short line under the name. */
  description?: string;
  /** An SVG path on a 24 by 24 grid, for the list of pages. */
  icon?: string;
  settings: Setting[];
}

export type SettingValue = string | boolean;
