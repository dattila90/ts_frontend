import { BACKEND_BASE_URL } from "@/lib/backend";

function getCookieValue(name: string) {
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${name}=`));

  if (!cookie) {
    return null;
  }

  return decodeURIComponent(cookie.split("=").slice(1).join("="));
}

export async function ensureSanctumCsrfCookie() {
  await fetch(`${BACKEND_BASE_URL}/sanctum/csrf-cookie`, {
    method: "GET",
    credentials: "include",
  });
}

export async function sanctumJsonPost(endpoint: string, payload: unknown) {
  await ensureSanctumCsrfCookie();

  const xsrfToken = getCookieValue("XSRF-TOKEN");

  return fetch(`${BACKEND_BASE_URL}${endpoint}`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(xsrfToken ? { "X-XSRF-TOKEN": xsrfToken } : {}),
    },
    body: JSON.stringify(payload),
  });
}

export async function sanctumJsonGet(endpoint: string) {
  return fetch(`${BACKEND_BASE_URL}${endpoint}`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "X-Requested-With": "XMLHttpRequest",
    },
  });
}

type SanctumUser = {
  email?: string;
};

export async function getSanctumUser() {
  const endpoints = ["/api/user", "/user"];

  for (const endpoint of endpoints) {
    const response = await fetch(`${BACKEND_BASE_URL}${endpoint}`, {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    });

    if (response.ok) {
      return (await response.json()) as SanctumUser;
    }

    if (response.status === 404) {
      continue;
    }

    if (response.status === 401) {
      return null;
    }

    return null;
  }

  return null;
}
