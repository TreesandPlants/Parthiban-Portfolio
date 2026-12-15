import { Composition } from "remotion";
import { TransitionPreview } from "./TransitionPreview";
import { EarthOnlyTest } from "./EarthOnlyTest";
import { CloudOnlyTest } from "./CloudOnlyTest";
import {
  EarthCloudTransition,
  EARTH_CLOUD_DURATION,
} from "./EarthCloudTransition";

export function RemotionRoot() {
  return (
    <>
    <Composition
  id="EarthOnlyTest"
  component={EarthOnlyTest}
  durationInFrames={124}
  fps={24}
  width={1920}
  height={1080}
/>
    <Composition
  id="CloudOnlyTest"
  component={CloudOnlyTest}
  durationInFrames={144}
  fps={24}
  width={1920}
  height={1080}
/>
      <Composition
        id="TransitionPreview"
        component={TransitionPreview}
        durationInFrames={90}
        fps={30}
        width={1920}
        height={1080}
      />

      <Composition
        id="EarthCloudTransition"
        component={EarthCloudTransition}
        durationInFrames={EARTH_CLOUD_DURATION}
        fps={24}
        width={1920}
        height={1080}
      />
    </>
  );
}