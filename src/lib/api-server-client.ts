import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { AppException } from "./ApiError";
import { ApiResponse } from "@/types/common";

const API_URL =
  process.env.NEXT_PUBLIC_API_SERVER_URL ?? "http://localhost:8004/api";

export type ApiServerFetchOptions = RequestInit & {
  authRequired?: boolean;
};

async function refreshSession(cookieStore: string) {
  const response = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: {
      Cookie: cookieStore,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Refresh failed");
  }
}

export async function apiServerFetch<T>(
  path: string,
  options: ApiServerFetchOptions = {},
): Promise<T> {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const URL = `${API_URL}${path}`;
  const timezone =
    headerStore.get("x-timezone") ??
    cookieStore.get("X-Timezone")?.value ??
    null;
  const doFetch = async () =>
    fetch(URL, {
      method: options.method ?? "GET",
      body: options.body,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
      credentials: "include",
      headers: {
        ...(options.headers ?? {}),
        Cookie: cookieStore.toString(),
        "Content-Type": "application/json",
        "User-Agent": headerStore.get("user-agent") ?? "",
        ...(timezone ? { "X-Timezone": timezone } : {}),
      },
    });

  let response = await doFetch();

  if (response.status === 401 && options.authRequired !== false) {
    try {
      console.error("Refresh Called");

      await refreshSession(cookieStore.toString());
      response = await doFetch(); // retry once
    } catch {
      redirect("/");
    }
  }
  if (response.status === 401 ){
    redirect("/");
  }

  if (!response.ok) {
    let errorBody: ApiResponse<unknown> | null = null;
    console.error("API code", response.status, "for URL", URL);

    try {
      errorBody = (await response.json()) as ApiResponse<unknown>;
    } catch {
      console.error("Failed to parse error response body of API", URL);
    }
    throw new AppException(
      response.status,
      errorBody?.message,
      errorBody?.data,
    );
  }

  if (response.status === 204) {
    return null as T;
  }

  return (await response.json()) as T;
}
