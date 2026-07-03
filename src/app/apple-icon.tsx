import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background:
            "linear-gradient(135deg, rgba(15,107,89,1) 0%, rgba(31,138,118,1) 100%)",
          display: "flex",
          height: "100%",
          justifyContent: "center",
          width: "100%",
        }}
      >
        <div
          style={{
            alignItems: "center",
            borderRadius: "50%",
            border: "8px solid rgba(255,255,255,0.92)",
            display: "flex",
            height: 96,
            justifyContent: "center",
            position: "relative",
            width: 96,
          }}
        >
          {[
            [38, 30],
            [56, 36],
            [38, 58],
            [56, 64],
            [48, 46],
          ].map(([left, top], index) => (
            <div
              key={index}
              style={{
                background: "rgba(255,255,255,0.96)",
                borderRadius: "50%",
                height: 10,
                left,
                position: "absolute",
                top,
                width: 10,
              }}
            />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
