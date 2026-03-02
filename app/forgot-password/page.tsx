"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import HomeLayout from "../home-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sanctumJsonPost } from "@/lib/sanctum";

export default function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    try {
      await sanctumJsonPost("/forgot-password", {
        email: formData.get("email"),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <HomeLayout centerContent>
      <div className="w-full flex flex-col items-center mx-auto max-w-md py-10">
        <h1 className="w-full text-left text-2xl font-semibold tracking-tight text-black dark:text-zinc-50">
          Elfelejtett jelszó
        </h1>

        <form className="mt-8 w-full space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="Email cím"
              required
            />
          </div>

          <Button
            type="submit"
            variant="submit"
            className="w-full"
            disabled={isSubmitting}
          >
            Jelszó visszaállítása
          </Button>
        </form>

        <div className="mt-5">
          <Button
            asChild
            variant="link"
            className="h-auto px-0 text-sm text-gray-900"
          >
            <Link href="/login">Bejelentkezés</Link>
          </Button>
        </div>
      </div>
    </HomeLayout>
  );
}
