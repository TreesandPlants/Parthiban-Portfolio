import { useEffect, useRef, useState } from 'react'
import { useSound } from '../context/SoundContext'
import NatureCard from '../components/NatureCard'
import TypingText from '../components/TypingText'
import CertificateViewer from '../components/CertificateViewer'
import useSectionAnimation from '../hooks/useSectionAnimation'

import '../styles/achievements.css'

const achievements = [
  {
    title: 'Introduction to HTML5',
    organization: 'Coursera',
    year: '2025',
    category: 'Web Development',
    description:
      'Successfully completed a course covering the fundamentals of HTML5 and modern web page structure.',
    certificate: '/certificates/HTML5.pdf',
    certificateFormat: 'pdf',
  },
  {
    title: 'Java (Basic)',
    organization: 'HackerRank',
    year: '2025',
    category: 'Programming',
    description:
      'Demonstrated foundational knowledge of Java programming concepts and problem-solving.',
    certificate: '/certificates/hackerrank-certificate.png',
    certificateFormat: 'jpg',
  },
]

export default function Achievements() {
  const { playSfx } = useSound()
  const videoRef = useRef(null)
  const { sectionRef, isVisible } = useSectionAnimation()

  const [headingComplete, setHeadingComplete] = useState(false)
  const [introComplete, setIntroComplete] = useState(false)
  const [revealedAchievements, setRevealedAchievements] = useState({})
  const [selectedCertificate, setSelectedCertificate] = useState(null)

  const certificateTriggerRef = useRef(null)

  // Play the background video only while this section is visible.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (isVisible) {
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [isVisible])

  const openCertificate = (item, event) => {
  playSfx('buttonClick')

  certificateTriggerRef.current = event.currentTarget
  setSelectedCertificate(item)
}

 const closeCertificate = () => {
  playSfx('buttonClick')
  setSelectedCertificate(null)
}

  return (
    <section
      className={`achievements-section ${isVisible ? 'is-visible' : ''}`}
      id="achievements"
      ref={sectionRef}
    >
      <video
        ref={videoRef}
        className="achievements-video"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
      >
        <source
          src="/videos/fire-achievements.mp4"
          type="video/mp4"
        />
      </video>

      <div className="achievements-overlay" />

      <div className="achievements-content">
        {/* Section heading */}
        <div className="achievements-heading">
          <p className="achievements-eyebrow">
            <TypingText
              text="LEARNING • GROWTH • PROGRESS"
              start={isVisible}
              onComplete={() => setHeadingComplete(true)}
            />
          </p>

          <h2>
            <TypingText
              text="Milestones of "
              start={headingComplete}
            />

            <span>
              <TypingText
                text="Growth."
                start={headingComplete}
              />
            </span>
          </h2>

          <p className="achievements-intro">
            <TypingText
              text="Every achievement represents a step forward in my journey of learning, building, and exploring technology."
              start={headingComplete}
              speed={22}
              onComplete={() => setIntroComplete(true)}
            />
          </p>
        </div>

        {/* Achievement cards */}
        <div className="achievements-grid">
          {achievements.map((item, index) => (
            <NatureCard
              key={item.title}
              isVisible={introComplete}
              delay={index * 180 + 100}
              variant="leaf"
              className="achievement-nature-card"
              onRevealComplete={() =>
                setRevealedAchievements((previous) => ({
                  ...previous,
                  [item.title]: true,
                }))
              }
            >
              <article className="achievement-card">
                <div className="achievement-top">
                  <div className="achievement-icon">
                    <span aria-hidden="true">✦</span>
                  </div>

                  <span className="achievement-year">
                    {item.year}
                  </span>
                </div>

                <span className="achievement-category">
                  {item.category}
                </span>

                <h3>
                  <TypingText
                    text={item.title}
                    start={!!revealedAchievements[item.title]}
                  />
                </h3>

                <p className="achievement-organization">
                  Issued by {item.organization}
                </p>

                <p className="achievement-description">
                  {item.description}
                </p>

                {/* Certificate action */}
                {item.certificate && (
                  <div className="achievement-actions">
                    <button
                      type="button"
                      className="achievement-action achievement-action--primary"
                      onClick={(event) => openCertificate(item, event)}
                    >
                      View Certificate
                      <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                )}

                <span className="achievement-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </article>
            </NatureCard>
          ))}
        </div>
      </div>

      {/* Certificate viewer */}
      {selectedCertificate && (
        <CertificateViewer
          certificate={selectedCertificate}
          onClose={closeCertificate}
          triggerRef={certificateTriggerRef}
        />
      )}
    </section>
  )
}
