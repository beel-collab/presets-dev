"use client";

import { Booking } from "@/components/presets/booking";
import { book, classes, saveCard, times } from "./sample";

export default function BookingBasic() {
  return <Booking title="What do you want to make?" choices={classes} times={times} most={6} where="14 Mill Lane, Portland" onSaveCard={saveCard} onBook={book} after={<p>Wear something that can get dirty. Aprons and tea are here.</p>} />;
}
