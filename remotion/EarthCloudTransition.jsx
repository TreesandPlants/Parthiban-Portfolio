import {
  AbsoluteFill,
  Sequence,
  OffthreadVideo,
  staticFile,
  interpolate,
  useCurrentFrame,
} from "remotion";

const EARTH_DURATION = 124;
const OVERLAP = 28;
const CLOUD_START = EARTH_DURATION - OVERLAP;
const CLOUD_DURATION = 144;

// Earth framing adjustment
const EARTH_ZOOM = 1.45;
const EARTH_OFFSET_Y = -10;

export function EarthCloudTransition() {
  const frame = useCurrentFrame();

  const cloudOpacity = interpolate(
    frame,
    [CLOUD_START, EARTH_DURATION],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* Zoomed Earth footage */}
      <Sequence from={0} durationInFrames={EARTH_DURATION}>
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <OffthreadVideo
            src={staticFile("videos/hailuo-earth.mp4")}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 50%",
              transform: `translateY(${EARTH_OFFSET_Y}%) scale(${EARTH_ZOOM})`,
              transformOrigin: "center center",
            }}
          />
        </AbsoluteFill>
      </Sequence>

      {/* Cloud footage */}
      <Sequence
        from={CLOUD_START}
        durationInFrames={CLOUD_DURATION}
      >
        <AbsoluteFill style={{ opacity: cloudOpacity }}>
          <OffthreadVideo
            src={staticFile("videos/firefly-clouds.mp4")}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 50%",
            }}
          />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
}

export const EARTH_CLOUD_DURATION =
  CLOUD_START + CLOUD_DURATION;