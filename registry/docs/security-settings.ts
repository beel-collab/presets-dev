import type { ComponentDocs } from "./types";

export const securitySettings: ComponentDocs = {
  name: "security-settings",
  whenToUse: ["The security part of someone’s own account settings."],
  whenNotToUse: [
    "Setting up an authenticator app. Use two-factor setup.",
    "A forgotten password. That needs a link by email, not the password people use now.",
  ],
  examples: [
    {
      title: "Security settings",
      description: "Sign out a device and watch its screen, or sign out all others at once.",
      file: "examples/security-settings/basic.tsx",
    },
  ],
  parts: [
    {
      name: "SecuritySettings",
      props: [
        { name: "devices", type: "Device[]", description: "The devices that are signed in. Mark the one in use with current, and a recent one with isNew." },
        { name: "email", type: "string", description: "For password managers, and to warn about a password with the email in it." },
        { name: "passwordChanged", type: "string", description: "When the password was last changed, in words." },
        { name: "recoveryCodes", type: "number | null", description: "How many recovery codes are left. null means two-step sign-in is off." },
        { name: "onChangePassword", type: "(change: PasswordChange) => Promise<boolean>", description: "Gets { now, next, signOutOthers }. Return false when the password they use now is wrong, and throw an error when it did not work." },
        { name: "onTurnOffTwoStep", type: "() => Promise<unknown>", description: "Turns two-step sign-in off. Throw an error when it did not work, and it stays on." },
        { name: "onSignOut", type: "(ids: string[]) => Promise<unknown>", description: "Signs out one or more devices. Throw an error when it did not work, and they stay in the list." },
        { name: "setUpHref", type: "string", description: "The page that turns two-step sign-in on, such as one with two-factor setup." },
        { name: "recoveryCodesHref", type: "string", description: "The page with new recovery codes. Without it, there is no link." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter on Change", action: "Opens the password form and moves to its first field." },
    { keys: "Escape", action: "While it asks about turning off two-step sign-in: keeps it on." },
  ],
  accessibility: [
    "After a device is signed out, the focus moves to the title of the list, and the change is read out.",
    "After the password changed, the focus goes back to the Change button.",
    "The drawings of the devices are hidden from screen readers. Each button says which device it signs out.",
  ],
  aiNotes: [
    "All three functions have to call your server. Check the password there, and never log it.",
    "signOutOthers comes with the password change. Do both on your server in one step. onSignOut is not called for it.",
    "Ask for the password or a code on your server before two-step sign-in is turned off. The block only asks if people are sure.",
    "place and seen are plain words. Write them on your server, so they are the same in the first render.",
    "devices and recoveryCodes are only read once. Give the block a new key to load others.",
  ],
  related: ["two-factor-setup", "password-strength", "confirm-button"],
};
