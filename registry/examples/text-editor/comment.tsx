"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Markdown } from "@/components/presets/markdown";
import { TextEditor } from "@/components/presets/text-editor";

export default function TextEditorComment() {
  const [comments, setComments] = useState(["The numbers for *March* are in. Can somebody look at the last row?"]);
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);

  return (
    <form
      className="grid w-full max-w-xl gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        setFailed(!text);
        if (!text) return;
        setComments([...comments, text]);
        setText("");
      }}
    >
      <ul className="grid gap-5" aria-label="Comments">
        {comments.map((comment, index) => (
          <li key={index} className="border-b pb-4">
            <Markdown text={comment} />
          </li>
        ))}
      </ul>
      <div className="grid gap-2">
        <span id="comment-label" className="text-sm font-medium">
          Your comment
        </span>
        {/* A new key gives an empty editor after sending. */}
        <TextEditor
          key={comments.length}
          aria-labelledby="comment-label"
          aria-describedby={failed ? "comment-error" : undefined}
          aria-invalid={failed}
          placeholder="Type “- ” for a list"
          onValueChange={(markdown) => {
            setText(markdown);
            setFailed(false);
          }}
        />
        {failed && (
          <p id="comment-error" className="text-sm text-destructive">
            Write a comment first.
          </p>
        )}
        <Button type="submit" className="justify-self-start">
          Send
        </Button>
      </div>
    </form>
  );
}
