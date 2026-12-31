export interface PropDocs {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface ComponentDocs {
  /** Install name. Also the URL and the file name in registry/components, registry/blocks or registry/screens. The title and description live in registry.json. */
  name: string;
  /** It fills the whole page, so its preview gets a page of its own. Always so for screens. */
  fullPage?: boolean;
  whenToUse: string[];
  whenNotToUse: string[];
  /** The first example is the main preview. `file` is a path inside registry. The website loads the code from there. */
  examples: { title: string; description?: string; file: string }[];
  /** One entry for each exported part, in the order people use them. */
  parts: { name: string; description?: string; props?: PropDocs[] }[];
  keyboard: { keys: string; action: string }[];
  accessibility: string[];
  aiNotes: string[];
  related: string[];
}
