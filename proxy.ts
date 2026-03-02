import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = new Set(["/", "/login", "/register", "/forgot-password"]);
const BACKEND_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_BASE_URL ?? "http://localhost:8000";
const AUTH_CHECK_ENDPOINTS = ["/api/user"];

async function isAuthenticated(request: NextRequest) {
  const cookie = request.headers.get("cookie");

  if (!cookie) {
    return false;
  }

  for (const endpoint of AUTH_CHECK_ENDPOINTS) {
    try {
      const response = await fetch(`${BACKEND_BASE_URL}${endpoint}`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
          Origin: request.nextUrl.origin,
          Referer: request.nextUrl.origin,
          Cookie: cookie,
        },
        cache: "no-store",
        redirect: "manual",
      });

      if (response.ok) {
        return true;
      }

      if (response.status === 404) {
        continue;
      }
    } catch {
      return false;
    }
  }

  return false;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  const authenticated = await isAuthenticated(request);

  if (!authenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(
      "redirect",
      `${pathname}${request.nextUrl.search}`
    );
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
