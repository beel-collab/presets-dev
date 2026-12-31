"use client";

import { useState } from "react";
import { Pagination } from "@/components/presets/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";

const customers = ["Lena Hoff", "Owen Adams", "Paige Nash", "Sam Ortiz", "Jonas Weber", "Mia Castell", "Elin Berg"];
const invoices = Array.from({ length: 300 }, (_, index) => ({
  number: 2300 - index,
  customer: customers[(index * 3) % customers.length],
  amount: 40 + ((index * 137) % 900),
}));

export default function PaginationBasic() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const shown = invoices.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="grid w-full max-w-2xl gap-4">
      <Table label="Invoices">
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead align="end">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map(({ number, customer, amount }) => (
            <TableRow key={number}>
              <TableCell className="font-medium tabular-nums">INV-{number}</TableCell>
              <TableCell className="text-muted-foreground">{customer}</TableCell>
              <TableCell align="end">${amount}.00</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination
        label="Invoice pages"
        className="px-4"
        page={page}
        total={invoices.length}
        pageSize={pageSize}
        onPageChange={setPage}
        pageSizes={[5, 10, 25]}
        onPageSizeChange={(size, page) => {
          setPageSize(size);
          setPage(page);
        }}
      />
    </div>
  );
}
