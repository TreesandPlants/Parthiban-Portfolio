import { parseMedia } from "@remotion/media-parser";
import { nodeReader } from "@remotion/media-parser/node";

const videos = [
  "public/videos/hailuo-earth.mp4",
  "public/videos/firefly-clouds.mp4",
  "public/videos/earth-cloud-transition-test.mp4",
];

for (const video of videos) {
  const metadata = await parseMedia({
    src: video,
    reader: nodeReader,
    acknowledgeRemotionLicense: true,
    fields: {
      durationInSeconds: true,
      dimensions: true,
      fps: true,
      slowFps: true,
      videoCodec: true,
      slowVideoBitrate: true,
      slowNumberOfFrames: true,
      size: true,
      container: true,
    },
  });

  console.log(`\n========== ${video} ==========`);
  console.log(`Duration: ${metadata.durationInSeconds} seconds`);
  console.log(
    `Dimensions: ${metadata.dimensions?.width} x ${metadata.dimensions?.height}`
  );
  console.log(`FPS (metadata): ${metadata.fps}`);
  console.log(`FPS (measured): ${metadata.slowFps}`);
  console.log(`Frame count: ${metadata.slowNumberOfFrames}`);
  console.log(`Codec: ${metadata.videoCodec}`);
  console.log(
    `Video bitrate: ${
      metadata.slowVideoBitrate
        ? (metadata.slowVideoBitrate / 1_000_000).toFixed(2) + " Mbps"
        : "Unavailable"
    }`
  );
  console.log(`File size: ${metadata.size} bytes`);
  console.log(`Container: ${metadata.container}`);
}