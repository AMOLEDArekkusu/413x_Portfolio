import { ImageResponse } from "next/og";
import { fullName } from "@/lib/facts";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { getPublicContent } from "@/lib/store";

export const dynamic = "force-static";

/** 1200×630 link-preview image, in the site's dark terminal colours. */
export async function GET() {
  const { profile, skillGroups } = await getPublicContent();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#06090a",
          color: "#d3f5df",
          borderBottom: "14px solid #39ff88",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#ffb300" }}>{SITE_NAME}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, color: "#ffffff" }}>{fullName(profile)}</div>
          <div style={{ display: "flex", marginTop: 16, fontSize: 38, color: "#39ff88" }}>{profile.role}</div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 28, color: "#9fc4ae" }}>
            {skillGroups.map((g) => g.category).join("  |  ")}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 28 }}>{SITE_URL.replace(/^https?:\/\//, "")}</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
