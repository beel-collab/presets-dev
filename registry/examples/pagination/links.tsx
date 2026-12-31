import { Pagination } from "@/components/presets/pagination";

export default function PaginationLinks() {
  // Read the page from the address, such as searchParams.page in Next.js.
  return <Pagination page={2} total={64} pageSize={12} href={(page) => `?page=${page}`} className="max-w-2xl" />;
}
