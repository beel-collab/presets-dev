"use client";

import { useState } from "react";
import { ApprovalQueue } from "@/components/presets/approval-queue";
import { sampleItems, sampleRules } from "./sample";

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 400));

export default function ApprovalQueueBasic() {
  const [rules, setRules] = useState(sampleRules);
  return (
    <ApprovalQueue
      items={sampleItems}
      rules={rules}
      onDecide={async ({ id, rule }) => {
        await save();
        const item = sampleItems.find((one) => one.id === id);
        const chosen = item?.rules?.find((one) => one.id === rule);
        if (item && chosen) setRules((all) => [...all, { ...chosen, agent: item.agent, icon: item.icon }]);
      }}
      onRemoveRule={async (id) => {
        await save();
        setRules((all) => all.filter((rule) => rule.id !== id));
      }}
    />
  );
}
