import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

type OgFrameProps = {
  kicker: string;
  headline: string;
  sub: string;
};

function OgFrame({ kicker, headline, sub }: OgFrameProps) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#FFFFFF",
        color: "#0F1419",
        padding: "64px 72px",
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
        borderBottom: "8px solid #2775CA",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 28, fontWeight: 500, letterSpacing: "-0.02em" }}>Trust Fund</div>
        <div
          style={{
            display: "flex",
            fontSize: 14,
            fontWeight: 500,
            color: "#0D9B6A",
            border: "1px solid rgba(13,155,106,0.35)",
            background: "rgba(13,155,106,0.08)",
            borderRadius: 999,
            padding: "6px 12px",
          }}
        >
          Solana
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 920 }}>
        <div
          style={{
            fontSize: 14,
            fontWeight: 500,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#6B727B",
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            fontSize: 56,
            fontWeight: 500,
            letterSpacing: "-0.03em",
            lineHeight: 1.12,
            color: "#0F1419",
          }}
        >
          {headline}
        </div>
        <div style={{ fontSize: 24, color: "#6B727B", lineHeight: 1.4 }}>{sub}</div>
      </div>
    </div>
  );
}

export function renderOgImage(props: OgFrameProps) {
  return new ImageResponse(<OgFrame {...props} />, { ...ogSize });
}
