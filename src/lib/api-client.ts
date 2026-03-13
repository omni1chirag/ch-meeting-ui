"use client";

import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { AppException } from "./ApiError";
import { ApiResponse } from "@/types/common";
import { disconnectSocket } from "./socket";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8004/api", // Default to localhost if not set
  withCredentials: true, // Include cookies in requests
});

// Optional: Add request interceptors for things like auth tokens
apiClient.interceptors.request.use(
  (config) => {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    config.headers.set("X-Timezone", timezone);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

let isRefreshing = false;

type FailedRequest = {
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
};

let failedQueue: FailedRequest[] = [];

function processQueue(error: unknown) {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(true);
    }
  });
  failedQueue = [];
}

async function refreshSession(): Promise<void> {
  // Cookie-based refresh: browser sends refresh_token automatically
  await apiClient.post("/auth/refresh");
}

apiClient.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & {
      _retry?: boolean;
    };
    const errorData = error.response?.data as any;
    // Detect Jira Auth requirement
    if (error.response?.status === 401 && errorData.data?.errorCode === "JIRA_OAUTH_REQUIRED") {
      // Return a specific AppException that the UI can recognize
      return Promise.reject(
        new AppException(401, "JIRA_OAUTH_REQUIRED", errorData.data)
      );
    }

    /* ======================================================
      HANDLE CANCEL REQUEST
    ====================================================== */
    if (
      axios.isCancel(error) ||
      error.code === "ERR_CANCELED" ||
      error.name === "CanceledError"
    ) {
      return Promise.reject(
        new AppException(
          0,
          "REQUEST_CANCELED",
          null,
          true
        )
      );
    }

    // Ignore non-401 errors
    if (error.response?.status !== 401) {
      let errorBody: ApiResponse<unknown> | null = null;
      try {
        errorBody = error.response?.data as ApiResponse<unknown>;
      } catch {
        console.error("Failed to parse error response body");
      }

      return Promise.reject(
        new AppException(
          error.response?.status || 500,
          errorBody?.message,
          errorBody?.data
        )
      );
    }

    // Never retry refresh endpoint itself
    if (originalRequest.url?.includes("/auth/refresh")) {
      disconnectSocket();
      window.location.href = "/";
      return Promise.reject(error);
    }

    // Prevent infinite retry loop
    if (originalRequest._retry) {
      disconnectSocket();
      window.location.href = "/";
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // If refresh already in progress → queue request
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(() => apiClient(originalRequest));
    }

    isRefreshing = true;

    try {
      await refreshSession();
      processQueue(null);
      return apiClient(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError);
      disconnectSocket();
      window.location.href = "/";
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export { apiClient };
