import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};

export const contentType = "image/png";

export default function Icon() {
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
            border: "16px solid rgba(255,255,255,0.92)",
            display: "flex",
            height: 264,
            justifyContent: "center",
            position: "relative",
            width: 264,
          }}
        >
          {[
            [108, 78],
            [162, 96],
            [104, 152],
            [156, 166],
            [130, 118],
          ].map(([left, top], index) => (
            <div
              key={index}
              style={{
                background: "rgba(255,255,255,0.96)",
                borderRadius: "50%",
                height: 28,
                left,
                position: "absolute",
                top,
                width: 28,
              }}
            />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
