import {
  AbsoluteFill,
  Video,
  staticFile,
} from "remotion";

export function CloudOnlyTest() {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Video
        src={staticFile("videos/firefly-clouds.mp4")}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
    </AbsoluteFill>
  );
}