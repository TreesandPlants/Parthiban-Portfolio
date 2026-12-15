
import { useEffect, useRef, useState } from 'react'
import '../styles/hero.css'
import TypingText from '../components/TypingText'
import { useSound } from '../context/SoundContext'

const leafParticles = [
  { id: 1, className: 'leaf-one' },
  { id: 2, className: 'leaf-two' },
  { id: 3, className: 'leaf-three' },
  { id: 4, className: 'leaf-four' },
  { id: 5, className: 'leaf-five' },
  { id: 6, className: 'leaf-six' },
  { id: 7, className: 'leaf-seven' },
]

export default function Hero({ isActive }) {
  const { playSfx } = useSound()
  const [showScroll, setShowScroll] = useState(false)
  const [nameAnimating, setNameAnimating] = useState(false)

  const animationTimer = useRef(null)

  const [completed, setCompleted] = useState({
    eyebrow: false,
    name: false,
    titleFirst: false,
    titleSecond: false,
    description: false,
    visitorHint: false,
  })

  const markComplete = (key) => {
    setCompleted((previous) => ({
      ...previous,
      [key]: true,
    }))
  }

  useEffect(() => {
    if (!completed.description) return

    const scrollTimer = setTimeout(() => {
      setShowScroll(true)
    }, 1500)

    return () => clearTimeout(scrollTimer)
  }, [completed.description])

  // Existing leaf-sweep interaction + click sound
const startLeafSweep = (playSound = false) => {
  if (nameAnimating) return

  clearTimeout(animationTimer.current)
  setNameAnimating(true)

  if (playSound) {
    playSfx('nameClick')
  }

  animationTimer.current = setTimeout(() => {
    setNameAnimating(false)
  }, 1900)
}

  useEffect(() => {
    return () => clearTimeout(animationTimer.current)
  }, [])

  return (
    <section className="hero-section" id="hero">

      {/* Main mountain video */}
      <video
        className="hero-video"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/images/mountain-fallback.jpg"
      >
        <source
          src="/videos/mountain-hero.mp4"
          type="video/mp4"
        />
      </video>

      {/* Cinematic overlay */}
      <div className="hero-overlay" />

      <div className="hero-content">

        {/* Welcome text */}
        <p className="hero-eyebrow">
          <TypingText
            text="WELCOME TO MY WORLD"
            speed={55}
            delay={500}
            start={isActive}
            onComplete={() => markComplete('eyebrow')}
          />
        </p>

        {/* Interactive name */}
        <div className="hero-name-wrapper">
          <button
            type="button"
            className={`hero-name ${
              nameAnimating ? 'is-animating' : ''
            }`}
            onClick={() => startLeafSweep(true)}
            onMouseEnter={() => {
              if (window.matchMedia('(hover: hover)').matches) {
                startLeafSweep(true)
              }
            }}
            aria-label="Parthiban. Activate the leaf animation."
          >
            <span className="hero-name-text">
              <TypingText
                text="PARTHIBAN"
                speed={110}
                delay={250}
                start={completed.eyebrow}
                onComplete={() => markComplete('name')}
              />
            </span>

            <span className="hero-name-underline" />

            {leafParticles.map((leaf) => (
              <span
                key={leaf.id}
                className={`leaf-particle ${leaf.className}`}
                aria-hidden="true"
              >
                <img
                  src="/images/leaves/leaf-1.png"
                  alt=""
                  draggable="false"
                />
              </span>
            ))}
          </button>
        </div>

        {/* Main tagline */}
        <h2 aria-label="Exploring Ideas. Creating Impact.">

          <TypingText
            text="Exploring Ideas."
            speed={65}
            delay={300}
            start={completed.name}
            onComplete={() => markComplete('titleFirst')}
          />

          <br />

          <TypingText
            text="Creating Impact."
            speed={65}
            delay={250}
            start={completed.titleFirst}
            onComplete={() => markComplete('titleSecond')}
          />

        </h2>

        {/* Description */}
        <p className="hero-description">
          <TypingText
            text="I'm an aspiring Data Analyst and Full Stack Developer passionate about transforming data into meaningful insights and building technology for a sustainable future."
            speed={18}
            delay={350}
            start={completed.titleSecond}
            onComplete={() => markComplete('description')}
          />
        </p>

        {/* CTA buttons */}
        {completed.description && (
          <div className="hero-buttons is-visible">
  <a
    href="#projects"
    className="hero-btn primary"
    onClick={() => playSfx('buttonClick')}
  >
    Explore My Work
  </a>

  <a
    href="#contact"
    className="hero-btn secondary"
    onClick={() => playSfx('buttonClick')}
  >
    Get in Touch
  </a>
</div>
        )}

      </div>

      {/* Visitor guidance */}
      <p
        className={`hero-scroll-hint ${
          showScroll ? 'is-visible' : ''
        }`}
      >
        {showScroll && (
          <TypingText
            text="Discover my journey, projects, and ideas below."
            speed={35}
            start={showScroll}
            onComplete={() => markComplete('visitorHint')}
          />
        )}
      </p>

      {/* Scroll indicator */}
      <a
        href="#about"
        className={`hero-scroll ${completed.visitorHint ? 'is-visible' : ''}`}
      >
        <span>
          {completed.visitorHint && (
            <TypingText
              text="SCROLL TO EXPLORE"
              speed={65}
              start={completed.visitorHint}
            />
          )}
        </span>

        <div className="scroll-line" />
      </a>

    </section>
  )
}