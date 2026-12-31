"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { LinkPreview, useLinks } from "@/components/presets/link-preview";
import { Textarea } from "@/components/presets/textarea";
import { loadLink, pages } from "@/registry/examples/link-preview/sample";

const notes = "https://presets.example/changelog/5-0";
const status = "https://status.presets.example/march-20";

/** An address at the end of a message is not shown twice, because the preview has it. */
const shorter = (text: string, links: string[]) => links.reduceRight((rest, link) => (rest.endsWith(link) ? rest.slice(0, -link.length).trim() : rest), text.trim());

export default function LinkPreviewBasic() {
  const [messages, setMessages] = useState([{ from: "Owen Adams", text: `The notes for 5.0 are online. ${notes}`, links: [notes] }]);
  const [text, setText] = useState(`They look great! Can we also tell people about Saturday? ${status}`);
  const { links, remove } = useLinks(text);

  return (
    <div className="w-full max-w-lg">
      <ul className="grid gap-6" aria-label="Messages">
        {messages.map((message, index) => (
          <li key={index} className="flex gap-3">
            <Avatar name={message.from} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{message.from}</p>
              <p className="mt-0.5 wrap-anywhere">{shorter(message.text, message.links)}</p>
              {message.links.map((link) => (
                <LinkPreview key={link} url={link} info={pages[link]} load={loadLink} layout="card" className="mt-2.5" />
              ))}
            </div>
          </li>
        ))}
      </ul>

      <form
        className="mt-6 rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!text.trim()) return;
          setMessages([...messages, { from: "Lena Hoff", text, links }]);
          setText("");
        }}
      >
        <Textarea aria-label="Your message" value={text} onChange={(event) => setText(event.target.value)} rows={2} placeholder="Write something, or paste a link" className="min-h-0 resize-none border-0 bg-transparent px-2 shadow-none" />
        {links.map((link) => (
          <LinkPreview key={link} url={link} load={loadLink} onRemove={() => remove(link)} className="mt-2" />
        ))}
        <div className="mt-3 flex justify-end">
          <Button type="submit" disabled={!text.trim()} focusableWhenDisabled>
            Send
          </Button>
        </div>
      </form>
    </div>
  );
}
