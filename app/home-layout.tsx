"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { DoorOpen, Menu, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSanctumUser, sanctumJsonPost } from "@/lib/sanctum";

type HomeLayoutProps = {
  children: React.ReactNode;
  centerContent?: boolean;
};

export default function HomeLayout({
  children,
  centerContent = false,
}: HomeLayoutProps) {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      await sanctumJsonPost("/logout", {});
      setUserEmail(null);
      setIsMobileMenuOpen(false);
      router.push("/login");
    } finally {
      setIsLoggingOut(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function loadUser() {
      try {
        const user = await getSanctumUser();
        if (isMounted) {
          setUserEmail(user?.email ?? null);
        }
      } catch {
        if (isMounted) {
          setUserEmail(null);
        }
      }
    }

    loadUser();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full flex-col bg-white dark:bg-black">
        <header className="w-full border-b border-zinc-200 dark:border-zinc-800">
          <div className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
            <Link href="/" className="flex gap-2 text-lg font-bold">
              <Image
                className="dark:invert"
                src="/logo.svg"
                alt="BlueSpot logo"
                width={100}
                height={20}
                priority
              />
            </Link>

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="sm:hidden"
              onClick={() => setIsMobileMenuOpen((value) => !value)}
              aria-label="Menü"
            >
              {isMobileMenuOpen ? (
                <X className="size-4" />
              ) : (
                <Menu className="size-4" />
              )}
            </Button>

            {userEmail ? (
              <div className="hidden items-center gap-3 sm:flex">
                <div className="flex size-10 items-center justify-center rounded-full bg-zinc-300 text-zinc-500">
                  <UserRound className="size-5" />
                </div>
                <span className="text-base font-semibold text-zinc-700 dark:text-zinc-200">
                  {userEmail}
                </span>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/50 dark:hover:text-red-300"
                  aria-label="Kijelentkezés"
                >
                  <DoorOpen className="size-4" />
                </Button>
              </div>
            ) : (
              <nav className="hidden items-center gap-2 sm:flex">
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="hover:bg-zinc-100"
                >
                  <Link href="/login">Bejelentkezés</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/register">Regisztráció</Link>
                </Button>
              </nav>
            )}

            {isMobileMenuOpen ? (
              <div className="absolute right-4 top-full z-20 mt-2 w-56 rounded-lg border border-zinc-200 bg-white p-2 shadow-md sm:hidden dark:border-zinc-800 dark:bg-zinc-950">
                {userEmail ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-3 rounded-md bg-zinc-100 px-3 py-2 dark:bg-zinc-900">
                      <div className="flex size-8 items-center justify-center rounded-full bg-zinc-300 text-zinc-500">
                        <UserRound className="size-4" />
                      </div>
                      <span className="truncate text-sm font-medium text-zinc-700 dark:text-zinc-200">
                        {userEmail}
                      </span>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/50 dark:hover:text-red-300"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                    >
                      <DoorOpen className="size-4" />
                      Kijelentkezés
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Button
                      asChild
                      variant="outline"
                      className="w-full justify-center hover:bg-zinc-100"
                    >
                      <Link
                        href="/login"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Bejelentkezés
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="default"
                      className="w-full justify-center"
                    >
                      <Link
                        href="/register"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Regisztráció
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </header>

        <div
          className={`flex flex-1 ${centerContent ? "items-center" : "items-start"}`}
        >
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
