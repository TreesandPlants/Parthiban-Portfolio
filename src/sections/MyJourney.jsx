import { useEffect, useRef, useState } from 'react'
import '../styles/my-journey.css'
import { useSound } from '../context/SoundContext'
import TypingText from '../components/TypingText'
import NatureCard from '../components/NatureCard'
import useSectionAnimation from '../hooks/useSectionAnimation'

const milestones = [
  {
    id: 'sslc',
    date: '2021-22',
    title: 'Secondary School Education',
    description: 'Developing essential knowledge and learning skills.',
    detailTitle: 'Building the Foundation',
    detailDescription:
      'Completed secondary schooling, developing a strong foundation in core academic subjects, logical thinking, and essential learning skills. This stage marked the beginning of my educational journey and curiosity to explore new ideas.',
    category: 'School Education',
    photos: [
      { src: '/images/journey/school-logo.jpg', alt: 'SSLC school photograph', label: 'School campus' },
      { src: '/images/journey/school-memories.jpg', alt: 'SSLC school memories', label: 'School memories' },
    ],
  },
  {
    id: 'hsc',
    date: '2023-24',
    title: 'Higher Secondary Education',
    description: 'Strengthening analytical thinking and academic interests.',
    detailTitle: 'Expanding Knowledge',
    detailDescription:
      'Completed higher secondary education, strengthening my analytical thinking, subject knowledge, and problem-solving abilities. This stage helped shape my academic interests and prepared me for the next step towards higher education.',
    category: 'Higher Secondary',
    photos: [
      { src: '/images/journey/hsc-school-logo.png', alt: 'HSC school photograph', label: 'School campus' },
      { src: '/images/journey/hsc-school-memories.jpg', alt: 'HSC school memories', label: 'School memories' },
    ],
  },
  {
    id: 'college',
    date: '2024 – 2028',
    title: 'B.Tech – Computer Science and Business Systems',
    description:
      'Pursuing my undergraduate degree at Ramco Institute of Technology, developing knowledge in computing, business systems and analytical thinking.',
    detailTitle: 'My Undergraduate Journey',
    detailDescription:
      'I am pursuing Computer Science and Business Systems at Ramco Institute of Technology. This journey allows me to explore programming, data analytics, software development and the connection between technology and business.',
    category: 'Higher Education',
    photos: [
      { src: '/images/journey/college-campus.png', alt: 'Ramco Institute of Technology campus', label: 'College campus' },
      { src: '/images/journey/college-memories.png', alt: 'College academic memories', label: 'Campus memories' },
    ],
  },
  {
    id: 'internship',
    date: 'Summer 2026',
    title: 'Full Stack Development Intern',
    description:
      'Gainied practical experience in full-stack development at Digisailor and applying technical knowledge to real-world projects.',
    detailTitle: 'My Internship Experience',
    detailDescription:
      'My internship at Digisailor is an opportunity to apply my development skills, understand practical software workflows and gain experience building full-stack applications.',
    category: 'Professional Experience',
    photos: [
      { src: '/images/journey/workplace.jpg', alt: 'Internship workplace photograph', label: 'Workplace' },
      { src: '/images/journey/experience.jpg', alt: 'Internship project photograph', label: 'Project experience' },
      { src: '/images/journey/PARTHIBAN D-36.jpg.jpeg', alt: 'Certificate of Completion', label: 'Cerficate of completion'},
    ],
  },
]

function JourneyMilestone({ milestone, index, active, onComplete, onOpen, }) {
  const { playSfx } = useSound()
  const [cardReady, setCardReady] = useState(false)
  const [titleStarted, setTitleStarted] = useState(false)
  const [descriptionStarted, setDescriptionStarted] = useState(false)

  return (
    <div className={`journey-item journey-item--${index % 2 === 0 ? 'left' : 'right'}`}>
      <div className="journey-marker">
        <span>{String(index + 1).padStart(2, '0')}</span>
      </div>

      <div className="journey-card-slot">
  <button
    type="button"
    className="journey-card-trigger"
    onClick={() => onOpen(milestone)}
    aria-label={`Explore ${milestone.title}`}
    aria-haspopup="dialog"
  >
    <NatureCard
      isVisible={active}
      variant="leaf"
      className="journey-card"
      onRevealComplete={() => setCardReady(true)}
    >
          <p className="journey-date">
            <TypingText
              text={milestone.date}
              start={cardReady}
              speed={55}
              onComplete={() => setTitleStarted(true)}
            />
          </p>

          <h3>
            <TypingText
              text={milestone.title}
              start={titleStarted}
              speed={38}
              onComplete={() => setDescriptionStarted(true)}
            />
          </h3>

          <p className="journey-description">
            <TypingText
              text={milestone.description}
              start={descriptionStarted}
              speed={22}
              onComplete={onComplete}
            />
          </p>
        </NatureCard>
        </button>
      </div>
    </div>
  )
}


function JourneyDetailPanel({ milestone, onClose }) {
  const { playSfx } = useSound()
  const [activePhotoIndex, setActivePhotoIndex] = useState(null)

  const galleryPhotos = milestone.photos.filter((photo) => photo.src)

  const showPreviousPhoto = () => {
  playSfx('journeyArrow')

  setActivePhotoIndex((current) =>
    current === 0 ? galleryPhotos.length - 1 : current - 1
  )
}

  const showNextPhoto = () => {
  playSfx('journeyArrow')

  setActivePhotoIndex((current) =>
    current === galleryPhotos.length - 1 ? 0 : current + 1
  )
}

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (activePhotoIndex !== null) {
        if (event.key === 'Escape') {
          setActivePhotoIndex(null)
        }

        if (event.key === 'ArrowLeft' && galleryPhotos.length > 1) {
          showPreviousPhoto()
        }

        if (event.key === 'ArrowRight' && galleryPhotos.length > 1) {
          showNextPhoto()
        }

        return
      }

      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activePhotoIndex, galleryPhotos.length, onClose])

  return (
    <div
      className="journey-detail-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="journey-detail-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="journey-detail-title"
      >
        <button
          type="button"
          className="journey-detail-close"
          onClick={onClose}
          aria-label="Close journey details"
        >
          &times;
        </button>

        <div className="journey-detail-gallery">
          {milestone.photos.map((photo, index) => {
            const photoIndex = galleryPhotos.indexOf(photo)

            return (
              <div className="journey-detail-photo" key={index}>
                {photo.src ? (
                  <button
                    type="button"
                    className="journey-photo-button"
                    onClick={() => {
  playSfx('buttonClick')
  setActivePhotoIndex(photoIndex)
}}
                    aria-label={`View ${photo.label}`}
                  >
                    <img src={photo.src} alt={photo.alt} />
                    <span className="journey-photo-expand">↗</span>
                  </button>
                ) : (
                  <div className="journey-photo-placeholder">
                    <span className="journey-photo-icon">✧</span>
                    <span>{photo.label}</span>
                    <small>Photo will be added here</small>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="journey-detail-content">
          <p className="journey-detail-category">
            {milestone.category}
          </p>

          <p className="journey-detail-date">
            {milestone.date}
          </p>

          <h2 id="journey-detail-title">
            {milestone.detailTitle}
          </h2>

          <p className="journey-detail-description">
            {milestone.detailDescription}
          </p>

          <div className="journey-detail-footer">
            <span>MY JOURNEY</span>
            <span className="journey-detail-leaf">✦</span>
          </div>
        </div>
      </div>

      {activePhotoIndex !== null && galleryPhotos[activePhotoIndex] && (
        <div
          className="journey-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
  playSfx('buttonClick')
  setActivePhotoIndex(null)
}
          }}
        >
          <button
            type="button"
            className="journey-lightbox-close"
            onClick={() => {
  playSfx('buttonClick')
  setActivePhotoIndex(null)
}}
            aria-label="Close photo viewer"
          >
            &times;
          </button>

          {galleryPhotos.length > 1 && (
            <button
              type="button"
              className="journey-lightbox-arrow journey-lightbox-previous"
              onClick={showPreviousPhoto}
              aria-label="Previous photo"
            >
              &#10094;
            </button>
          )}

          <figure className="journey-lightbox-figure">
            <img
              src={galleryPhotos[activePhotoIndex].src}
              alt={galleryPhotos[activePhotoIndex].alt}
            />

            <figcaption>
              <span>{galleryPhotos[activePhotoIndex].label}</span>
              <span>
                {activePhotoIndex + 1} / {galleryPhotos.length}
              </span>
            </figcaption>
          </figure>

          {galleryPhotos.length > 1 && (
            <button
              type="button"
              className="journey-lightbox-arrow journey-lightbox-next"
              onClick={showNextPhoto}
              aria-label="Next photo"
            >
              &#10095;
            </button>
          )}
        </div>
      )}
    </div>
  )
}



export default function MyJourney() {
  const { playSfx } = useSound()
  const { sectionRef, isVisible } = useSectionAnimation()
  const [selectedMilestone, setSelectedMilestone] = useState(null)
  const [titleStarted, setTitleStarted] = useState(false)
  const [introStarted, setIntroStarted] = useState(false)
  const [timelineStarted, setTimelineStarted] = useState(false)
  const [activeMilestone, setActiveMilestone] = useState(0)
  const timelineRef = useRef(null)
  const arrowPathRef = useRef(null)

  const [arrowPosition, setArrowPosition] = useState({
  x: 50,
  y: 0,
  angle: 180,
})

useEffect(() => {
  if (!timelineStarted) return

  let animationFrame

  const updateArrow = () => {
    cancelAnimationFrame(animationFrame)

    animationFrame = requestAnimationFrame(() => {
      const timeline = timelineRef.current
      const path = arrowPathRef.current

      if (!timeline || !path) return

      const rect = timeline.getBoundingClientRect()

      // Track progress as the timeline passes the viewport center.
      const progress = Math.max(
        0,
        Math.min(
          1,
          (window.innerHeight * 0.5 - rect.top) / rect.height
        )
      )

      const totalLength = path.getTotalLength()
      const point = path.getPointAtLength(progress * totalLength)

      // Calculate the direction of the arrow along the curved path.
      const nextPoint = path.getPointAtLength(
        Math.min(totalLength, progress * totalLength + 1)
      )

      const previousPoint = path.getPointAtLength(
        Math.max(0, progress * totalLength - 1)
      )

      const dx = nextPoint.x - previousPoint.x
      const dy = nextPoint.y - previousPoint.y

      const angle = Math.atan2(dx, -dy) * (180 / Math.PI)

      setArrowPosition({
        x: point.x,
        y: point.y,
        angle,
      })
    })
  }

  updateArrow()

  window.addEventListener('scroll', updateArrow, { passive: true })
  window.addEventListener('resize', updateArrow)

  return () => {
    cancelAnimationFrame(animationFrame)
    window.removeEventListener('scroll', updateArrow)
    window.removeEventListener('resize', updateArrow)
  }
}, [timelineStarted])

  const handleMilestoneComplete = () => {
    setActiveMilestone((current) => current + 1)
  }

  const handleOpenMilestone = (milestone) => {
  playSfx('buttonClick')
  setSelectedMilestone(milestone)
}

const handleCloseMilestone = () => {
  playSfx('buttonClick')
  setSelectedMilestone(null)
}

  return (
    <section
      ref={sectionRef}
      id="journey"
      className={`journey-section ${isVisible ? 'is-visible' : ''}`}
    >
      <video
        className="journey-video"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
      >
        <source src="/videos/journey-forest.mp4" type="video/mp4" />
      </video>

      <div className="journey-overlay" />

      <div className="journey-container">
        <header className="journey-header">
          <p className="journey-eyebrow">
            <TypingText
              text="THE PATH SO FAR"
              start={isVisible}
              speed={65}
              onComplete={() => setTitleStarted(true)}
            />
          </p>

          <h2>
            <TypingText
              text="My Journey"
              start={titleStarted}
              speed={75}
              onComplete={() => setIntroStarted(true)}
            />
          </h2>

          <p className="journey-intro">
            <TypingText
              text="Every experience is a step forward. Explore the milestones that have shaped my academic and professional journey."
              start={introStarted}
              speed={24}
              onComplete={() => setTimelineStarted(true)}
            />
          </p>
        </header>

        <div
  ref={timelineRef}
  className={`journey-timeline ${timelineStarted ? 'timeline-started' : ''}`}
>
  <svg
    className="journey-arrow-layer"
    viewBox="0 0 100 1000"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path
      ref={arrowPathRef}
      className="journey-arrow-path"
      d="
        M 50 0
        C 50 130, 42 150, 42 250
        S 58 370, 58 500
        S 42 630, 42 750
        S 50 870, 50 1000
      "
    />

    <g
      className="journey-moving-arrow"
      transform={`translate(${arrowPosition.x} ${arrowPosition.y}) rotate(${arrowPosition.angle})`}
    >
      <path d="M 0 -13 L 10 9 L 0 4 L -10 9 Z" />
    </g>
  </svg>

          {milestones.map((milestone, index) => (
            <JourneyMilestone
              key={milestone.id}
              milestone={milestone}
              index={index}
              active={timelineStarted && activeMilestone >= index}
              onComplete={handleMilestoneComplete}
              onOpen={handleOpenMilestone}
            />
          ))}
        </div>

        {activeMilestone >= milestones.length && (
          <p className="journey-end-note">
            And the journey continues...
          </p>
        )}
      </div>
      {selectedMilestone && (
  <JourneyDetailPanel
    milestone={selectedMilestone}
    onClose={handleCloseMilestone}
  />
)}
    </section>
  )
}