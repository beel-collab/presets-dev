"use client";

import { useRef } from "react";
import { type TreeItem, TreeView } from "@/components/presets/tree-view";

const customers: TreeItem[] = [
  { id: "presets", name: "Presets", hasChildren: true },
  { id: "northwind", name: "Northwind (fails once)", hasChildren: true },
  { id: "globe", name: "Globe Travel", hasChildren: true },
];

export default function TreeViewLoading() {
  const hasFailed = useRef(false);

  async function loadProjects({ id }: TreeItem) {
    // Replace this with a request to your server.
    await new Promise((resolve) => setTimeout(resolve, 900));
    if (id === "northwind" && !hasFailed.current) {
      hasFailed.current = true;
      throw new Error("No connection");
    }
    return id === "globe" ? [] : ["Website", "Mobile app", "Billing"].map((name) => ({ id: `${id}-${name}`, name }));
  }

  return (
    <div className="w-full max-w-xs">
      <TreeView label="Customers" items={customers} loadChildren={loadProjects} className="min-h-64" />
    </div>
  );
}
