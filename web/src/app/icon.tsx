import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 20% 20%, #c084fc, #5b21b6)",
          color: "#fff",
          fontSize: 32,
          fontWeight: 700,
          fontFamily: "Inter, 'SF Pro Display', system-ui",
        }}
      >
        CB
      </div>
    ),
    size
  );
}

