"use client";

import { FormEvent, useState } from "react";
import { Calendar, Check, Clock3 } from "lucide-react";
import { VisuallyHidden } from "radix-ui";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { sanctumJsonPost } from "@/lib/sanctum";

type NewTimeEntryDialogProps = {
  onCreated: () => Promise<void> | void;
};

export function NewTimeEntryDialog({ onCreated }: NewTimeEntryDialogProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    date?: string;
    hours?: string;
    description?: string;
  }>({});

  async function handleCreateTimeEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsCreating(true);
    setCreateError(null);
    setFieldErrors({});

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await sanctumJsonPost("/api/time-entries", {
        date: formData.get("date"),
        hours: formData.get("hours"),
        description: formData.get("description"),
      });

      if (!response.ok) {
        const errorData = (await response.json().catch(() => null)) as {
          message?: string;
          errors?: {
            date?: string[];
            hours?: string[];
            description?: string[];
          };
        } | null;

        const parsedFieldErrors = {
          date: errorData?.errors?.date?.[0],
          hours: errorData?.errors?.hours?.[0],
          description: errorData?.errors?.description?.[0],
        };

        setFieldErrors(parsedFieldErrors);

        const hasFieldError = Object.values(parsedFieldErrors).some(Boolean);
        if (!hasFieldError) {
          setCreateError(errorData?.message ?? "Sikertelen mentés.");
        }
        return;
      }

      setIsDialogOpen(false);
      form.reset();
      await onCreated();
      toast.custom(
        () => (
          <div className="flex min-w-[320px] items-center gap-4 rounded-2xl bg-[#0cc400] px-6 py-4 text-white shadow-lg">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-[#0cc400]">
              <Check className="size-6" strokeWidth={3} />
            </span>
            <span className="text-[17px] font-medium leading-none">
              Az adatok mentése sikeres!
            </span>
          </div>
        ),
        {
          duration: 3000,
        },
      );
    } catch {
      setCreateError("Hálózati hiba történt. Próbáld újra.");
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button
          size="lg"
          variant={"submit"}
          className="btn-primary h-12 px-8 text-base"
        >
          + Új óra
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xs sm:max-w-xs p-10">
        <VisuallyHidden.Root>
          <DialogTitle>Új időpont</DialogTitle>
        </VisuallyHidden.Root>
        <form className="space-y-4" onSubmit={handleCreateTimeEntry}>
          <div className="space-y-2">
            <Label htmlFor="date">Dátum</Label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400" />
              <Input
                id="date"
                name="date"
                type="date"
                required
                className={cn(
                  "pl-10 [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full",
                  fieldErrors.date
                    ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/30"
                    : undefined,
                )}
              />
            </div>
            {fieldErrors.date ? (
              <p className="text-sm text-red-600 dark:text-red-400">
                {fieldErrors.date}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="hours">Óra</Label>
            <div className="relative">
              <Clock3 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400" />
              <Input
                id="hours"
                name="hours"
                type="text"
                required
                className={cn(
                  "pl-10",
                  fieldErrors.hours
                    ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/30"
                    : undefined,
                )}
              />
            </div>
            {fieldErrors.hours ? (
              <p className="text-sm text-red-600 dark:text-red-400">
                {fieldErrors.hours}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Megjegyzés</Label>
            <Textarea
              id="description"
              name="description"
              rows={4}
              placeholder="Megjegyzés"
              className={
                fieldErrors.description
                  ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/30"
                  : undefined
              }
            />
            {fieldErrors.description ? (
              <p className="text-sm text-red-600 dark:text-red-400">
                {fieldErrors.description}
              </p>
            ) : null}
          </div>

          {createError ? (
            <p className="text-sm text-red-600 dark:text-red-400">
              {createError}
            </p>
          ) : null}

          <DialogFooter className="flex-row justify-end">
            <Button
              type="submit"
              size="lg"
              variant="submit"
              className="h-10 flex-1 px-4 text-sm sm:h-12 sm:flex-none sm:px-8 sm:text-base"
              disabled={isCreating}
            >
              Mentés
            </Button>
            <Button
              size="lg"
              variant={"destructive"}
              className="h-10 flex-1 px-4 text-sm sm:h-12 sm:flex-none sm:px-8 sm:text-base"
              onClick={() => setIsDialogOpen(false)}
            >
              Mégse
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
