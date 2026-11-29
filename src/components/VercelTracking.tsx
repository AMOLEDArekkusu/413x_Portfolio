"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/** True for the admin portal, which shouldn't count as visitor traffic. */
function isAdminUrl(url: string) {
  try {
    const { pathname } = new URL(url, "http://x");
    return pathname === "/admin" || pathname.startsWith("/admin/");
  } catch {
    return false;
  }
}

/** Vercel Web Analytics + Speed Insights, skipping /admin. */
export function VercelTracking() {
  return (
    <>
      <Analytics beforeSend={(event) => (isAdminUrl(event.url) ? null : event)} />
      <SpeedInsights beforeSend={(data) => (isAdminUrl(data.url) ? null : data)} />
    </>
  );
}
