
import { useEffect, useRef, useState } from "react";
import SolarSystem from "./SolarSystem";
import SplitText from "./SplitText";
import { useMusic } from "../context/MusicContext";
import { useSound } from "../context/SoundContext";

function EarthLanding({ onEnter, isLeaving }) {
  const landingRef = useRef(null);
  const [isDeparting, setIsDeparting] = useState(false);
  const [isEarthHovered, setIsEarthHovered] = useState(false);
  const [audioPanelOpen, setAudioPanelOpen] = useState(false);

  const music = useMusic();
  const sound = useSound();

  const masterEnabled = music.enabled || sound.enabled;

  function toggleMasterAudio() {
    if (masterEnabled) {
      music.pauseMusic();
      sound.setEnabled(false);
    } else {
      sound.setEnabled(true);
      music.playMusic();
    }
  }

  useEffect(() => {
    const landing = landingRef.current;
    if (!landing) return;

    function setZoom() {
      const earth = landing.querySelector(".earth");
      if (!earth) return;

      const earthSize = earth.getBoundingClientRect().width;
      if (!earthSize) return;

      const screenDiagonal = Math.hypot(
        window.innerWidth,
        window.innerHeight
      );

      const zoom = (screenDiagonal / earthSize) * 1.15;

      landing.style.setProperty("--zoom", zoom.toFixed(2));
    }

    setZoom();
    window.addEventListener("resize", setZoom);

    return () => {
      window.removeEventListener("resize", setZoom);
    };
  }, []);

  return (
    <section
      ref={landingRef}
      className={`landing ${isLeaving ? "leaving" : ""} ${
  isDeparting ? "departing" : ""
} ${isEarthHovered ? "earth-hovered" : ""}`}
      id="landing"
    >
      <SolarSystem
  onEnter={onEnter}
  onEarthHover={setIsEarthHovered}
  onDepartureStart={() => setIsDeparting(true)}
/>

      {/* Central Audio Controller */}
      <div className="landing-audio">
        <button
          className="audio-invitation"
          onClick={() => setAudioPanelOpen((previous) => !previous)}
          aria-expanded={audioPanelOpen}
          aria-label="Open audio controls"
        >
          <span className="audio-invitation-icon">♫</span>
          <span>EXPERIENCE WITH SOUND</span>
          <span className="audio-invitation-arrow">
            {audioPanelOpen ? "−" : "+"}
          </span>
        </button>

        {audioPanelOpen && (
          <div className="audio-control-panel">
            <div className="audio-panel-heading">
              <div>
                <span className="audio-panel-eyebrow">
                  SYSTEM SETTINGS
                </span>
                <h3>Audio Experience</h3>
              </div>

              <button
                className="audio-panel-close"
                onClick={() => setAudioPanelOpen(false)}
                aria-label="Close audio controls"
              >
                ×
              </button>
            </div>

            <div className="audio-master-control">
              <div>
                <span className="audio-master-title">
                  Master Audio
                </span>
                <span className="audio-master-status">
                  {masterEnabled ? "All audio enabled" : "Audio muted"}
                </span>
              </div>

              <button
                className={`audio-master-toggle ${
                  masterEnabled ? "active" : ""
                }`}
                onClick={toggleMasterAudio}
                role="switch"
                aria-checked={masterEnabled}
                aria-label="Toggle all audio"
              >
                <span />
              </button>
            </div>

            <div className="audio-volume-control">
              <div className="audio-volume-heading">
                <span>♫ Background Music</span>
                <span>{Math.round(music.volume * 100)}%</span>
              </div>

              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={music.volume}
                onChange={(event) =>
                  music.setVolume(event.target.value)
                }
                aria-label="Background music volume"
              />
            </div>

            <div className="audio-volume-control">
              <div className="audio-volume-heading">
                <span>◖ Sound Effects</span>
                <span>{Math.round(sound.volume * 100)}%</span>
              </div>

              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={sound.volume}
                onChange={(event) =>
                  sound.setVolume(Number(event.target.value))
                }
                aria-label="Sound effects volume"
              />
            </div>

            <p className="audio-panel-footer">
              Immerse yourself in the experience.
            </p>
          </div>
        )}
      </div>

      {/* Existing landing guidance */}
      <div className="prompt">
        <div className="mission-label">
          <span className="mission-indicator" />
          <span>SOLAR SYSTEM EXPLORATION PROTOCOL</span>
        </div>

        <SplitText
          text="YOUR JOURNEY BEGINS IN SPACE"
          className="line line-main"
          startIndex={0}
        />

        <SplitText
          text="A WORLD OF IDEAS AWAITS."
          className="line line-highlight"
          startIndex={30}
        />

        <p className="mission-description">
          Somewhere in this Solar System lies a world
          of creativity, technology and possibilities.
        </p>

        <div className="destination-status">
          <span className="destination-dot" />
          <span>
            {isEarthHovered
              ? "DESTINATION LOCKED — EARTH"
              : "DESTINATION IDENTIFIED: EARTH"}
          </span>
        </div>

        <div className="earth-guidance">
          <span className="guidance-icon">◎</span>
          <span>
            {isEarthHovered
              ? "ENTER THIS WORLD"
              : "SELECT EARTH TO BEGIN YOUR JOURNEY"}
          </span>
          <span className="guidance-arrow">↗</span>
        </div>
      </div>
    </section>
  );
}

export default EarthLanding;