"use client";

import { useState } from "react";
import { Pagination } from "@/components/presets/pagination";

export default function PaginationCompact() {
  const [page, setPage] = useState(9);

  return <Pagination label="Order pages" page={page} total={312} onPageChange={setPage} className="max-w-xs" />;
}
