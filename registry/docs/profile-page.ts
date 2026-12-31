import type { ComponentDocs } from "./types";

export const profilePage: ComponentDocs = {
  name: "profile-page",
  whenToUse: [
    "The page that shows a person to others: cover, photo, a few words, and what they work on.",
    "The page where people edit their own name, photo, role, contact details and language.",
  ],
  whenNotToUse: [
    "Choices that are saved one by one, such as switches. Save those as people change them, like notification settings does.",
    "Changing a password or signing out devices. Use security settings.",
    "Editing other people. Use members.",
  ],
  examples: [
    {
      title: "Public profile",
      description: "How others see a person. The time in Berlin is the real one.",
      file: "examples/profile-page/public.tsx",
    },
    {
      title: "Edit your profile",
      description: "Change something and load the page again: it is still there. The email owen@presets.example shows an error from the server.",
      file: "examples/profile-page/basic.tsx",
    },
  ],
  parts: [
    {
      name: "PublicProfile",
      description: "In its own file, profile-page-public.",
      props: [
        { name: "person", type: "PublicPerson", description: "name and role, and if you have them about, photo, cover, status, place, timeZone and since." },
        { name: "actions", type: "ReactNode", description: "Buttons at the top, such as a link to write an email. For the person: a link to the page where they edit it." },
        { name: "numbers", type: "{ label, value }[]", description: "Two to four numbers." },
        { name: "projects", type: "PublicProject[]", description: "What the person works on: name, text, a short note and a link." },
        { name: "facts", type: "{ label, value }[]", description: "Short facts, such as what to ask this person about." },
        { name: "children", type: "ReactNode", description: "More parts at the end, such as an ActivityHeatmap." },
      ],
    },
    {
      name: "ProfilePage",
      props: [
        { name: "profile", type: "Profile", description: "What is saved now: name, role, email, phone and language." },
        { name: "photo", type: "string | null", default: "null", description: "The address of the photo." },
        { name: "languages", type: "{ value: string; label: string }[]", description: 'The languages your product speaks, each written in its own language. value is a code such as "en".' },
        { name: "onSave", type: "(profile: Profile) => Promise<ProfileProblems | void>", description: "Return what is wrong with single fields, such as { email: \"Someone else uses this email.\" }. Throw an error when nothing was saved." },
        { name: "onUploadPhoto", type: "(file, { signal, onProgress }) => Promise<string>", description: "Sends the square photo and returns its address. The photo is saved right away, not with the other fields." },
        { name: "onPhotoChange", type: "(photo: string | null) => Promise<unknown>", description: "Saves which photo belongs to the person: the address from onUploadPhoto, or null when people remove it. Throw an error when it did not work, and the old photo comes back." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter in a field", action: "Saves all changes." },
    { keys: "Tab", action: "Goes through the fields, the ways back, and then the bar with Save changes." },
    { keys: "Escape", action: "When it asks about leaving: stays on the page." },
  ],
  accessibility: [
    "The public page has one title with the name, and a heading for each part. The cover needs a text that says what is in the picture.",
    "The bar with the number of changes is read out, and so is Saved.",
    "A wrong field gets the focus, and its error is read out.",
    "After taking back one change, the focus goes to its field. After saving with the button, it goes to the title.",
    "Each language in the list is marked with its own language, so screen readers say it right.",
  ],
  aiNotes: [
    "Email, phone and other private things do not belong in PublicProfile, unless the person agreed to show them.",
    "timeZone is a name such as Europe/Berlin. Leave it out when the person does not want to show it.",
    "onSave gets all fields, also the ones that did not change. Check them again on your server.",
    "Changes that are not saved are kept in sessionStorage of this tab. Remove useDraft if your fields are too private for that.",
    "The browser’s own back button inside a single page app cannot be stopped by the question about leaving. The changes are kept and come back when people return to the page.",
    "Do not switch the email until people pressed a link sent to the new address. Do that on your server, and change the hint under the field if it works another way.",
    "Pass only languages that your product really speaks.",
    "The card has no overflow-hidden, because the bar sticks to the bottom of the window. Do not put it inside a box that cuts off its content.",
  ],
  related: ["activity-heatmap", "team", "avatar-upload", "phone-input", "notification-settings", "security-settings"],
};
