import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/** Vercel Web Analytics + Speed Insights. Rendered by the public layout only. */
export function VercelTracking() {
  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
