import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

// Default preview card used when a page is shared on WhatsApp, Facebook or X.
export const alt = `${site.displayName}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#0B1026", color: "#F8FAFC" }}>
        <div style={{ display: "flex", height: 12, width: 220, borderRadius: 6, background: "linear-gradient(90deg, #7C3AED, #22D3EE)" }} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 110, fontWeight: 800, letterSpacing: -3 }}>{site.displayName}</div>
          <div style={{ fontSize: 48, color: "#22D3EE", marginTop: 12 }}>{site.tagline}</div>
        </div>
        <div style={{ fontSize: 30, color: "#CBD5E1", maxWidth: 900 }}>Reviewed health information for Ghana and Africa</div>
      </div>
    ),
    size,
  );
}
