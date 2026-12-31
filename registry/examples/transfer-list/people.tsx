"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { TransferList } from "@/components/presets/transfer-list";

const people = [
  ["Lena Hoff", "Berlin"],
  ["Owen Adams", "Dublin"],
  ["Paige Nash", "Leeds"],
  ["Sam Ortiz", "Austin"],
  ["Jonas Weber", "Hamburg"],
  ["Megan Parker", "Boston"],
  ["Theo Laurent", "Lyon"],
  ["Ada Mason", "Bristol"],
  ["Clara Lind", "Malmö"],
  ["Diego Ramos", "Porto"],
].map(([label, description]) => ({ value: label, label, description, icon: <Avatar name={label} className="size-7 text-[0.6875rem]" /> }));

export default function TransferListPeople() {
  const [order, setOrder] = useState(["Paige Nash", "Owen Adams", "Clara Lind"]);

  return (
    <div className="grid w-full max-w-2xl gap-3">
      <TransferList label="Team" chosenLabel="On call" items={people} value={order} onValueChange={setOrder} max={4} searchPlaceholder="Search by name or city" empty="Nobody is on call." />
      <p className="text-sm text-muted-foreground">{order.length ? `${order[0]} is called first. The next person is called after 5 minutes.` : "Choose at least one person."}</p>
    </div>
  );
}
