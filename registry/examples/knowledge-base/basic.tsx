"use client";

import { useState } from "react";
import { KnowledgeBase } from "@/components/presets/knowledge-base";
import { createServer, questions, sources, test } from "./sample";

export default function KnowledgeBaseBasic() {
  const [server] = useState(createServer);
  return <KnowledgeBase sources={sources} server={server} questions={questions} defaultTest={test} />;
}
