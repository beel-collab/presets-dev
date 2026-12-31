import type { ComponentDocs } from "./types";

export const avatarUpload: ComponentDocs = {
  name: "avatar-upload",
  whenToUse: ["The photo of a person, team or project, in a profile or settings."],
  whenNotToUse: ["Documents, or more than one picture. Use a file upload.", "Only showing a photo. Use an avatar."],
  examples: [
    { title: "A photo to start with", description: "Drag the photo, zoom and save it. Cancel shows how it looks without a photo. People can also choose or drop their own.", file: "examples/avatar-upload/basic.tsx" },
    { title: "In a form", description: "Without a photo, it starts with the upload button. Required. Saving fails once here, so you can try again.", file: "examples/avatar-upload/form.tsx" },
  ],
  parts: [
    {
      name: "AvatarUpload",
      props: [
        { name: "upload", type: "(file: File, { signal, onProgress }) => Promise<string>", description: "Sends the square JPG and returns its address. Throw an Error to show its message. Required." },
        { name: "value", type: "string | null", description: "The address of the photo, when you control it." },
        { name: "defaultValue", type: "string | null", description: "The photo it starts with." },
        { name: "onValueChange", type: "(value: string | null) => void", description: "Called with the new address after saving, and with null after removing." },
        { name: "startWith", type: "string", description: "The address of a photo that opens ready to be moved and saved, such as the one from the service people signed in with. Its server has to allow your website to read it." },
        { name: "fallback", type: "ReactNode", description: "Shows when there is no photo, such as an Avatar with the name. A person icon when left out." },
        { name: "size", type: "number", default: "112", description: "Width of the circle in pixels. While people move the photo, it is at least 184 wide." },
        { name: "outputSize", type: "number", default: "512", description: "The largest width of the saved photo in pixels. Small photos are not made larger." },
        { name: "maxMegabytes", type: "number", default: "10", description: "The largest photo people can choose." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "required", type: "boolean", default: "false", description: "Stops the form when there is no photo." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and blocks changes." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "Move the photo in the circle. With Shift, in bigger steps." },
    { keys: "+ / -", action: "Zoom in and out." },
    { keys: "0", action: "Puts the photo back in the middle." },
    { keys: "Tab", action: "Goes to the zoom slider, Save photo and Cancel." },
  ],
  accessibility: [
    "Everything that can be dragged also works with the keys and the zoom slider.",
    "Focus moves to the photo after choosing it, but not when it opens by itself with startWith, and back to the button after saving or canceling.",
    "Saving, errors and removing are announced.",
  ],
  aiNotes: [
    "upload is required and nothing is saved without it. The ones in the examples are fake.",
    "startWith is not saved until people press Save photo. For a photo that is already saved, use value.",
    "upload gets a square JPG with a white background, not the photo people chose. The circle is only how it is shown.",
    "The form gets the address that upload returns, not the file.",
    "Return an address that really opens. After a reload the photo is loaded from there.",
    "Removing only calls onValueChange with null. Delete the photo on your server yourself.",
    "Check the type and size again on your server.",
  ],
  related: ["avatar", "file-upload", "field"],
};
