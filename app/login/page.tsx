"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import HomeLayout from "../home-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sanctumJsonPost } from "@/lib/sanctum";

export default function LoginPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    setEmailError(null);

    const formData = new FormData(event.currentTarget);

    try {
      const response = await sanctumJsonPost("/login", {
        email: formData.get("email"),
        password: formData.get("password"),
      });

      if (response.ok) {
        router.push("/dashboard");
        return;
      }

      const errorData = (await response.json().catch(() => null)) as {
        message?: string;
        errors?: {
          email?: string[];
        };
      } | null;

      const backendEmailError = errorData?.errors?.email?.[0] ?? null;

      setEmailError(backendEmailError);
      setSubmitError(
        backendEmailError ?? errorData?.message ?? "Sikertelen bejelentkezés.",
      );
    } catch {
      setSubmitError("Hálózati hiba történt. Próbáld újra.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <HomeLayout centerContent>
      <div className="w-full flex flex-col items-center mx-auto max-w-md py-10">
        <h1 className="w-full text-left text-2xl font-semibold tracking-tight text-black dark:text-zinc-50">
          Bejelentkezés
        </h1>

        <form className="mt-8 w-full space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="Email"
              required
            />
            {emailError ? (
              <p className="text-sm text-red-600 dark:text-red-400">
                {emailError}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Jelszó"
                className="pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                aria-label={
                  showPassword ? "Jelszó elrejtése" : "Jelszó mutatása"
                }
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>

            <div className="w-full flex justify-end">
              <Button
                asChild
                variant="link"
                className="h-auto px-0 text-sm text-gray-500"
              >
                <Link href="/forgot-password">Elfelejtett jelszó?</Link>
              </Button>
            </div>
          </div>

          <Button
            type="submit"
            variant="submit"
            className="w-full"
            disabled={isSubmitting}
          >
            Bejelentkezés
          </Button>

          {submitError ? (
            <p className="text-sm text-red-600 dark:text-red-400">
              {submitError}
            </p>
          ) : null}
        </form>

        <div className="mt-8 w-full space-y-4 justify-center items-center flex flex-col gap-1">
          <Button
            asChild
            variant="link"
            className="h-auto px-0 text-sm text-gray-900 hover:text-gray-900"
          >
            <Link href="/register">Regisztráció</Link>
          </Button>
        </div>
      </div>
    </HomeLayout>
  );
}
