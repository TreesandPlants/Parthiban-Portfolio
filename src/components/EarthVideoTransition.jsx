import { useRef, useEffect, useState } from "react";

function EarthVideoTransition({ onComplete }) {
  const transitionRef = useRef(null);
  const completedRef = useRef(false);
  const [videoVisible, setVideoVisible] = useState(false);

  function finishTransition() {
    if (completedRef.current) return;

    completedRef.current = true;
    onComplete?.();
  }

  useEffect(() => {
    const video = transitionRef.current;

    if (!video) return;

    let cancelled = false;

    function revealVideo() {
      if (cancelled) return;
      setVideoVisible(true);
    }

    function handleReady() {
      // Reveal only after the browser has a decoded frame.
      if (typeof video.requestVideoFrameCallback === "function") {
        video.requestVideoFrameCallback(revealVideo);
      } else {
        revealVideo();
      }
    }

    // Register listeners before starting playback.
    video.addEventListener("loadeddata", handleReady, { once: true });
    video.addEventListener("error", finishTransition, { once: true });

    video.play().catch((error) => {
      console.error("Earth-cloud transition playback failed:", error);
      finishTransition();
    });

    return () => {
      cancelled = true;
      video.removeEventListener("loadeddata", handleReady);
      video.removeEventListener("error", finishTransition);
    };
  }, []);

  return (
    <div className="earth-video-transition">
      <video
        ref={transitionRef}
        className={`transition-video ${
          videoVisible ? "video-visible" : "video-hidden"
        }`}
        src="/videos/earth-cloud-transition-optimized.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={finishTransition}
      />
    </div>
  );
}

export default EarthVideoTransition;