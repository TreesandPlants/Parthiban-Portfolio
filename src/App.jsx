import { useCallback, useState } from "react";
import "./video-transition.css";
import CinematicTransition from "./components/CinematicTransition";
import Navbar from "./components/Navbar";
import EarthLanding from "./components/EarthLanding";
import EarthVideoTransition from "./components/EarthVideoTransition";
import CloudTransition from "./components/CloudTransition";
import Hero from "./sections/Hero";
import About from "./sections/About";
import Skills from "./sections/Skills";
import Projects from "./sections/Projects";
import Achievements from "./sections/Achievements";
import Contact from "./sections/Contact";
import MyJourney from "./sections/MyJourney";
import { SoundProvider } from "./context/SoundContext";
import { MusicProvider } from "./context/MusicContext";

function App() {
  const [leaving, setLeaving] = useState(false);
  const [videoActive, setVideoActive] = useState(false);
  const [entered, setEntered] = useState(false);

  // Earth camera departure finishes -> start the video sequence
  function handleEnter() {
    if (leaving || entered) return;

    setLeaving(true);
    setVideoActive(true);
  }

const handleVideoComplete = useCallback(() => {
  setVideoActive(false);
  setEntered(true);
}, []);

  return (
    <SoundProvider>
      <MusicProvider>
    <>
      {!entered && (
  <EarthLanding
    onEnter={handleEnter}
    isLeaving={leaving}
  />
)}

      {videoActive && (
        <EarthVideoTransition
          onComplete={handleVideoComplete}
        />
      )}

      <div
        className={`portfolio ${
          entered ? "portfolio-entered" : "portfolio-waiting"
        }`}
      >
        <Navbar />

        {/* Cinematic Hero section */}
        <Hero isActive={entered} />

        {/* About section */}
        <About />

        {/* My Journey section */}
        <MyJourney />

        {/* Skills section */}
        <Skills/>

        {/* Projects section */}
        <Projects/>

        {/* Achievements section */}
        <Achievements/>

        {/* Contact section */}
        <Contact/>
      </div>
      <CinematicTransition enabled={entered} />
    </>
    </MusicProvider>
    </SoundProvider>
  );
}

export default App;