"use client";

import { AiChat } from "@/components/presets/ai-chat";
import { ModelPicker } from "@/components/presets/model-picker";
import { models } from "@/registry/examples/model-picker/models";
import { firstQuestions, sampleChats, streamAnswer } from "./sample";

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 400));

export default function AiChatBasic() {
  return (
    <AiChat
      chats={sampleChats}
      stream={streamAnswer}
      questions={firstQuestions}
      tools={<ModelPicker models={models} side="top" align="end" className="ms-auto h-9 rounded-full pointer-coarse:h-11" />}
      onSave={save}
      onDelete={save}
      onFeedback={save}
      onUpload={async ({ name, size }) => {
        await save();
        return { name, size };
      }}
    />
  );
}
