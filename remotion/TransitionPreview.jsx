import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from "remotion";

export function TransitionPreview() {
  const frame = useCurrentFrame();

  const opacity = interpolate(
    frame,
    [0, 20, 70, 89],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at center, #17466b, #050b18 75%)",
        justifyContent: "center",
        alignItems: "center",
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
        opacity,
      }}
    >
      <div
        style={{
          fontSize: 72,
          fontWeight: 700,
          letterSpacing: 8,
        }}
      >
        REMOTION READY
      </div>

      <div
        style={{
          marginTop: 24,
          fontSize: 24,
          letterSpacing: 5,
          color: "#9bc9e8",
        }}
      >
        YOUR JOURNEY BEGINS IN SPACE
      </div>
    </AbsoluteFill>
  );
}