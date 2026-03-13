"use client";

import { useEffect } from "react";

export function TimezoneInitializer() {
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    document.cookie = `X-Timezone=${tz}; path=/; SameSite=Lax`;
  }, []);

  return null;
}
