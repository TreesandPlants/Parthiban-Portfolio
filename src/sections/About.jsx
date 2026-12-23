import {useEffect, useCallback, useRef, useState } from 'react'
import '../styles/about.css'
import ResumeFlipbook from '../components/ResumeFlipbook'
import InteractiveProfile from '../components/InteractiveProfile'
import TypingText from '../components/TypingText'
import NatureCard from '../components/NatureCard'
import useSectionAnimation from '../hooks/useSectionAnimation'
import { useSound } from '../context/SoundContext'
import LazyBackgroundVideo from '../components/LazyBackgroundVideo'

export default function About() {
  const { playSfx } = useSound()
  const { sectionRef, isVisible } = useSectionAnimation()
  const videoRef = useRef(null)
  const [resumeOpen, setResumeOpen] = useState(false)
const resumeTriggerRef = useRef(null)

const closeResume = useCallback(() => {
  setResumeOpen(false)
}, [])
  const [typing, setTyping] = useState({
    eyebrow: false,
    headingFirst: false,
    headingSecond: false,
    name: false,
    descriptionFirst: false,
    descriptionSecond: false,
    interestLabel: false,
  })

  const [mainCardReady, setMainCardReady] = useState(false)
  const [interestCardReady, setInterestCardReady] = useState(false)

  const complete = (key) => {
    setTyping((previous) => ({
      ...previous,
      [key]: true,
    }))
  }
  const [resumeReady, setResumeReady] = useState(false)
  useEffect(() => {
  if (!typing.interestLabel) return

  const timer = setTimeout(() => {
    setResumeReady(true)
  }, 900)

  return () => clearTimeout(timer)
}, [typing.interestLabel])

  return (
    <section
      ref={sectionRef}
      className={`about-section ${isVisible ? 'is-visible' : ''}`}
      id="about"
    >

      {/* Forest background - load when About becomes visible */}
<video
  ref={videoRef}
  className="about-video"
  autoPlay
  muted
  loop
  playsInline
  preload="auto"
  src="/videos/optimized/mountain-forest.mp4"
  aria-hidden="true"
/>

      <div className="about-overlay" />

      <div className="about-container">

        {/* Interactive profile */}
        <div className="about-profile-reveal">
          <InteractiveProfile />
        </div>

        {/* Main About card */}
        <NatureCard
          isVisible={isVisible}
          variant="leaf"
          delay={0}
          className="about-glass-card"
          onRevealComplete={() => setMainCardReady(true)}
        >

          <div className="about-content">

            {/* 1. Eyebrow */}
            <p className="about-eyebrow">
              <TypingText
                text="PORTFOLIO / ABOUT"
                speed={55}
                start={mainCardReady}
                onComplete={() => complete('eyebrow')}
              />
            </p>

            {/* 2. Heading */}
            <h2 aria-label="A Little About Me">

              <TypingText
                className="about-heading-first"
                text="A Little "
                speed={65}
                start={typing.eyebrow}
                onComplete={() => complete('headingFirst')}
              />

              <span className="about-heading-second">
                <TypingText
                  text="About Me"
                  speed={65}
                  start={typing.headingFirst}
                  onComplete={() => complete('headingSecond')}
                />
              </span>

            </h2>

            {/* 3. Name */}
            <p className="about-name">
              I'm{' '}
              <span>
                <TypingText
                  text="Parthiban"
                  speed={75}
                  start={typing.headingSecond}
                  onComplete={() => complete('name')}
                />
              </span>
            </p>

            {/* 4. First description */}
            <p className="about-description">
              <TypingText
                text="I'm a Computer Science and Business Systems student interested in data analytics, full-stack development, and sustainable technology."
                speed={18}
                start={typing.name}
                onComplete={() => complete('descriptionFirst')}
              />
            </p>

            {/* 5. Second description */}
            <p className="about-description">
              <TypingText
                text="I enjoy exploring how technology and data can solve real-world problems and create meaningful impact."
                speed={18}
                start={typing.descriptionFirst}
                onComplete={() => complete('descriptionSecond')}
              />
            </p>

          </div>
          {/* Resume CTA - revealed after Areas of Interest */}
<div
  className={`about-resume-action ${
    resumeReady ? 'is-visible' : ''
  }`}
>
  <button
    ref={resumeTriggerRef}
    type="button"
    className="about-resume-btn"
    onClick={() => {
  playSfx('buttonClick')
  setResumeOpen(true)
}}
  >
    <span className="resume-btn-icon">↗</span>
    View My Resume
  </button>

  <span className="resume-btn-caption">
    Explore my professional journey
  </span>
</div>

          {/* Areas of Interest */}
          <div className="about-details">

            <NatureCard
              isVisible={typing.descriptionSecond}
              variant="leaf"
              delay={0}
              className="about-detail-card"
              onRevealComplete={() => setInterestCardReady(true)}
            >

              {/* 6. Interest label */}
              <span className="detail-label">
                <TypingText
                  text="AREAS OF INTEREST"
                  speed={55}
                  start={interestCardReady}
                  onComplete={() => complete('interestLabel')}
                />
              </span>

              {/* 7. Individual interest tags */}
              <div className="about-interests">

                <span className={`interest-tag ${typing.interestLabel ? 'is-visible' : ''}`}>
                  Data Analytics
                </span>

                <span className={`interest-tag ${typing.interestLabel ? 'is-visible' : ''}`}>
                  Full-Stack Development
                </span>

                <span className={`interest-tag ${typing.interestLabel ? 'is-visible' : ''}`}>
                  Environmental Technology
                </span>

              </div>

            </NatureCard>

          </div>

        </NatureCard>

      </div>
      {/* Resume Viewer */}
{resumeOpen && (
  <div
    className="resume-modal"
    role="dialog"
    aria-modal="true"
    aria-label="Resume viewer"
    onClick={(event) => {
      if (event.target === event.currentTarget) {
        setResumeOpen(false)
      }
    }}
  >
    <div className="resume-modal-content">

      <div className="resume-modal-header">
        <div>
          <span className="resume-modal-label">
            PROFESSIONAL PROFILE
          </span>
          <h3>My Resume</h3>
        </div>

        <div className="resume-modal-actions">
          <a
            href="/documents/Parthiban_Resume.pdf"
            download="Parthiban_Resume.pdf"
            className="resume-download-btn"
          >
            Download Resume ↧
          </a>

          <button
            type="button"
            className="resume-close-btn"
            onClick={() => {
  playSfx('buttonClick')
  setResumeOpen(false)
}}
            aria-label="Close resume viewer"
          >
            ×
          </button>
        </div>
      </div>

      <div className="resume-pdf-container">
        <iframe
          src="/documents/PARTHIBAN.pdf#view=FitH"
          title="Parthiban Resume"
          className="resume-pdf"
        />
      </div>

    </div>
  </div>
)}
{resumeOpen && (
  <ResumeFlipbook
    onClose={closeResume}
    triggerRef={resumeTriggerRef}
  />
)}
    </section>
  )
}
