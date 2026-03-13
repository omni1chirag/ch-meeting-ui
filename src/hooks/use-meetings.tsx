import { useSyncExternalStore } from "react";

export function useMeetingStorage() {
  return useSyncExternalStore(
    (callback) => {
      window.addEventListener("storage", callback);
      return () => window.removeEventListener("storage", callback);
    },
    () => sessionStorage.getItem("meetingData"),
    () => null
  );
}