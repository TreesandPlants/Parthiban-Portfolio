import {
  AbsoluteFill,
  Video,
  staticFile,
} from "remotion";

export function EarthOnlyTest() {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Video
        src={staticFile("videos/hailuo-earth.mp4")}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
        }}
      />
    </AbsoluteFill>
  );
}