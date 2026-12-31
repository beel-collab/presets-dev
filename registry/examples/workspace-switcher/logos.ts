const presets =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><path d="M0 0h160v160H0z"/><path fill="#fff" transform="translate(30 30)" d="M4 0H7a40 40 0 0 1 40 40a3 3 0 0 0 6 0V4a4 4 0 0 1 4-4H96a4 4 0 0 1 4 4V7a40 40 0 0 1-40 40a3 3 0 0 0 0 6H96a4 4 0 0 1 4 4V96a4 4 0 0 1-4 4H93a40 40 0 0 1-40-40a3 3 0 0 0-6 0V96a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V93a40 40 0 0 1 40-40a3 3 0 0 0 0-6H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Z"/></svg>';

/** Square logos as addresses. In your app, use the logo that each company uploaded. A company without one shows its letters. */
export const logos: Record<string, string> = { Presets: `data:image/svg+xml,${encodeURIComponent(presets)}` };
