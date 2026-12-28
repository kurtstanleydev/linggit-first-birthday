import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "Yishen Konstantina De Dios — 1st Birthday & Christening Invitation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const portraitBuffer = await readFile(join(process.cwd(), "public", "images", "yishen-portrait.jpg"));
  const portraitDataUrl = `data:image/jpeg;base64,${portraitBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#FFFBF4",
          padding: "28px",
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        {/* Inner brushed-gold stationery border */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            borderRadius: "24px",
            border: "2px solid #DFC9A4",
            backgroundColor: "#FFFDF9",
            overflow: "hidden",
            boxShadow: "0 24px 60px rgba(44, 34, 30, 0.12)",
          }}
        >
          {/* Left: Framed Portrait on Deep Espresso-Berry Archival Panel */}
          <div
            style={{
              width: "470px",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#1B1210",
              padding: "32px",
              position: "relative",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                borderRadius: "20px",
                overflow: "hidden",
                border: "3px solid rgba(216, 190, 139, 0.65)",
              }}
            >
              <img
                src={portraitDataUrl}
                alt="Yishen Konstantina De Dios"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center 20%",
                }}
              />
            </div>
          </div>

          {/* Right: Editorial Keepsake Typography */}
          <div
            style={{
              flex: 1,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "52px 54px",
              backgroundColor: "#FFFBF4",
            }}
          >
            {/* Top Monogram & Occasion Pill */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "8px 18px",
                  borderRadius: "999px",
                  backgroundColor: "#F8EAEF",
                  border: "1px solid #EBC6D3",
                  color: "#9E3359",
                  fontSize: "15px",
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  fontFamily: "sans-serif",
                  textTransform: "uppercase",
                }}
              >
                1st Birthday &amp; Christening
              </div>

              <div
                style={{
                  width: "46px",
                  height: "46px",
                  borderRadius: "999px",
                  border: "1.5px solid #D8BE8B",
                  backgroundColor: "#FFFDF9",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#9E3359",
                  fontSize: "24px",
                  fontWeight: 700,
                }}
              >
                Y
              </div>
            </div>

            {/* Center Celebrant Name */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div
                style={{
                  fontSize: "54px",
                  fontWeight: 700,
                  color: "#2B1F1A",
                  lineHeight: 1.06,
                  letterSpacing: "-0.02em",
                }}
              >
                Yishen Konstantina
              </div>
              <div
                style={{
                  fontSize: "38px",
                  fontWeight: 600,
                  color: "#9E3359",
                  lineHeight: 1.1,
                }}
              >
                De Dios
              </div>
              <div
                style={{
                  marginTop: "18px",
                  width: "76px",
                  height: "2px",
                  backgroundColor: "#D8BE8B",
                }}
              />
            </div>

            {/* Bottom Event Details */}
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  fontSize: "21px",
                  fontWeight: 700,
                  color: "#2B1F1A",
                  fontFamily: "sans-serif",
                }}
              >
                <span>Sunday, January 10, 2027</span>
                <span style={{ color: "#C9A465" }}>•</span>
                <span>9:00 AM</span>
              </div>
              <div
                style={{
                  fontSize: "18px",
                  color: "#6B564B",
                  fontFamily: "sans-serif",
                }}
              >
                Parañaque City, Metro Manila
              </div>
              <div
                style={{
                  marginTop: "6px",
                  fontSize: "14px",
                  color: "#8A7366",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  fontFamily: "sans-serif",
                }}
              >
                Tap to open invitation &amp; RSVP
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
