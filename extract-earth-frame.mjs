import { getVideoMetadata, extractFrames } from "@remotion/media-utils";

const video = "public/videos/earth-cloud-transition.mp4";

const metadata = await getVideoMetadata(video);

console.log("Video dimensions:", metadata.width, "x", metadata.height);

const frames = await extractFrames({
  src: video,
  timestampsInSeconds: [0],
});

console.log("Extracted frames:", frames.length);

if (frames.length > 0) {
  console.log("Frame extraction completed.");
}