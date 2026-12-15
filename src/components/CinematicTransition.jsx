import { useEffect, useRef } from "react";
import { useSound } from "../context/SoundContext";
import "../styles/cinematic-transition.css";

const transitions = [
  {
    id: "hero-about",
    from: "hero",
    to: "about",
    video: "/videos/mountain-transition.mp4",
    sound: "transitionHeroAbout",
    startRatio: 0.25,
    endRatio: 0.02,
    opacity: 0.40,
    fadeIn: 0.15,
    fadeOut: 0.24,
  },
  {
    id: "about-journey",
    from: "about",
    to: "journey",
    video: "/videos/forest-transition.mp4",
    sound: "transitionAboutJourney",
    startRatio: 0.50,
    endRatio: 0.02,
    opacity: 0.40,
    fadeIn: 0.15,
    fadeOut: 0.24,
  },

{
  id: "journey-skills",
  from: "journey",
  to: "skills",
  video: "/videos/underwater-transition.mp4",
  sound: "transitionJourneySkills",
  startRatio: 0.50,
  endRatio: 0.02,
  opacity: 0.40,
  fadeIn: 0.15,
  fadeOut: 0.24,
},

{
  id: "skills-projects",
  from: "skills",
  to: "projects",
  video: "/videos/river-forest-transition.mp4",
  sound: "transitionSkillsProjects",
  startRatio: 0.50,
  endRatio: 0.02,
  opacity: 0.40,
  fadeIn: 0.15,
  fadeOut: 0.24,
},

{
  id: "projects-achievements",
  from: "projects",
  to: "achievements",
  video: "/videos/sunset-forest-transition.mp4",
  sound: "transitionProjectsAchievements",
  startRatio: 0.50,
  endRatio: 0.02,
  opacity: 0.40,
  fadeIn: 0.15,
  fadeOut: 0.24,
},


{
  id: "achievements-contact",
  from: "achievements",
  to: "contact",
  video: "/videos/forest-sunset-transition.mp4",
  sound: "transitionAchievementsContact",
  startRatio: 0.50,
  endRatio: 0.02,
  opacity: 0.40,
  fadeIn: 0.15,
  fadeOut: 0.24,
},

];

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function CinematicTransition({ enabled = false }) {
  const layerRef = useRef(null);
  const videosRef = useRef({});
  const { playSfx } = useSound();
  const previousProgressRef = useRef({});
  const lastScrollYRef = useRef(0);
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let animationFrame = null;

    const updateTransitions = () => {
      const scrollY = window.scrollY;
      const isScrollingDown = scrollY > lastScrollYRef.current;

      transitions.forEach((transition) => {
        const layer = layerRef.current;
        const video = videosRef.current[transition.id];

        if (!layer || !video) return;

        const fromSection = document.getElementById(
          transition.from
        );

        const toSection = document.getElementById(
          transition.to
        );

        if (!fromSection || !toSection) return;

        const fromTop =
          fromSection.getBoundingClientRect().top + scrollY;

        const toTop =
          toSection.getBoundingClientRect().top + scrollY;

        const fromHeight = fromSection.offsetHeight;
        const toHeight = toSection.offsetHeight;

        const start =
          fromTop + fromHeight * transition.startRatio;

        const end =
          toTop + toHeight * transition.endRatio;

        const range = Math.max(end - start, 1);

        const progress = clamp(
          (scrollY - start) / range,
          0,
          1
        );

        const previousProgress =
  previousProgressRef.current[transition.id];

if (
  hasInitializedRef.current &&
  isScrollingDown &&
  transition.sound &&
  previousProgress <= 0 &&
  progress > 0
) {
  playSfx(transition.sound);
}

previousProgressRef.current[transition.id] = progress;

        const fadeIn = clamp(
          progress / transition.fadeIn,
          0,
          1
        );

        const fadeOut = clamp(
          (1 - progress) / transition.fadeOut,
          0,
          1
        );

        const opacity =
          Math.min(fadeIn, fadeOut) * transition.opacity;

        layer.style.setProperty(
          `--${transition.id}-opacity`,
          opacity.toString()
        );

        layer.style.setProperty(
          `--${transition.id}-visibility`,
          opacity > 0 ? "visible" : "hidden"
        );

        // Synchronise footage with scroll position.
        if (
          Number.isFinite(video.duration) &&
          video.duration > 0
        ) {
          const targetTime = progress * video.duration;

          if (
            Math.abs(video.currentTime - targetTime) > 0.04
          ) {
            try {
              video.currentTime = targetTime;
            } catch {
              // Wait for the browser's next available seek.
            }
          }
        }

        video.pause();
      });
      hasInitializedRef.current = true;
      lastScrollYRef.current = scrollY;
    };

    const handleScroll = () => {
      if (animationFrame !== null) return;

      animationFrame = window.requestAnimationFrame(() => {
        updateTransitions();
        animationFrame = null;
      });
    };

    const handleResize = () => {
      updateTransitions();
    };

    updateTransitions();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);

      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
      }
    };
  }, [enabled, playSfx]);

  if (!enabled) return null;

  return (
    <div
      ref={layerRef}
      className="cinematic-transition"
      aria-hidden="true"
    >
      {transitions.map((transition) => (
        <div
          key={transition.id}
          className="cinematic-transition-layer"
          style={{
            opacity: `var(--${transition.id}-opacity, 0)`,
            visibility: `var(--${transition.id}-visibility, hidden)`,
          }}
        >
          <video
            ref={(element) => {
              videosRef.current[transition.id] = element;
            }}
            className="cinematic-transition-video"
            muted
            playsInline
            preload="auto"
            tabIndex={-1}
            onLoadedMetadata={() => {
              // The next scroll update synchronises the video.
            }}
          >
            <source src={transition.video} type="video/mp4" />
          </video>

          <div className="cinematic-transition-overlay" />
        </div>
      ))}
    </div>
  );
}

export default CinematicTransition;