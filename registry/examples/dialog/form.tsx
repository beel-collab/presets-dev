import { Button } from "@/components/presets/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/presets/dialog";
import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

export default function DialogForm() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Rename project</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename project</DialogTitle>
          <DialogDescription>Your whole team will see it.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input name="name" defaultValue="Website redesign" autoComplete="off" />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Rename</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
