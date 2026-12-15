import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { projects } from '../data/projectData'
import NatureCard from '../components/NatureCard'
import TypingText from '../components/TypingText'
import useSectionAnimation from '../hooks/useSectionAnimation'
import { useSound } from '../context/SoundContext'

import '../styles/projects.css'

export default function Projects() {
  const { playSfx } = useSound()
  const videoRef = useRef(null)
  const { sectionRef, isVisible } = useSectionAnimation()

  const [activeProject, setActiveProject] = useState(null)
  const [headingComplete, setHeadingComplete] = useState(false)
  const [introComplete, setIntroComplete] = useState(false)
  const [revealedProjects, setRevealedProjects] = useState({})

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

  // Close the viewer with Escape and prevent background scrolling.
  useEffect(() => {
    if (!activeProject) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
  closeProject()
}
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeProject])

  const openProject = (project) => {
  playSfx('buttonClick')
  setActiveProject(project)
}

const closeProject = () => {
  playSfx('buttonClick')
  setActiveProject(null)
}

  return (
    <section
      className={`projects-section ${isVisible ? 'is-visible' : ''}`}
      id="projects"
      ref={sectionRef}
    >
      <video
        ref={videoRef}
        className="projects-video"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
      >
        <source
          src="/videos/green-land-projects.mp4"
          type="video/mp4"
        />
      </video>

      <div className="projects-overlay" />

      <div className="projects-content">
        <div className="projects-heading">
          <p className="projects-eyebrow">
            <TypingText
              text="BUILDING IDEAS INTO REALITY"
              start={isVisible}
              onComplete={() => setHeadingComplete(true)}
            />
          </p>

          <h2>
            <TypingText
              text="Things I've "
              start={headingComplete}
            />
            <span>
              <TypingText
                text="Built."
                start={headingComplete}
              />
            </span>
          </h2>

          <p className="projects-intro">
            <TypingText
              text="A collection of projects where technology, creativity, and meaningful problem-solving come together."
              start={headingComplete}
              speed={22}
              onComplete={() => setIntroComplete(true)}
            />
          </p>
        </div>

        <div className="projects-grid">
          {projects.map((project) => (
            <NatureCard
              key={project.id}
              isVisible={introComplete}
              delay={120}
              variant="leaf"
              className="project-nature-card"
              onRevealComplete={() =>
                setRevealedProjects((previous) => ({
                  ...previous,
                  [project.id]: true,
                }))
              }
            >
              <article className="project-card">
                <div className="project-card-top">
                  <span className="project-category">
                    {project.category}
                  </span>

                  <span className="project-number">
                    {project.number}
                  </span>
                </div>

                <h3>
                  <TypingText
                    text={project.title}
                    start={!!revealedProjects[project.id]}
                  />
                </h3>

                <p className="project-tagline">
                  {project.tagline}
                </p>

                <p className="project-description">
                  {project.description}
                </p>

                <div className="project-technologies">
                  {project.technologies.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>

                <div className="project-links">
                  <button
                    type="button"
                    className="project-link primary-link"
                    onClick={() => openProject(project)}
                  >
                    Explore Project
                    <span aria-hidden="true">↗</span>
                  </button>

                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-link secondary-link"
                  >
                    Live Demo
                    <span aria-hidden="true">↗</span>
                  </a>

                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-link github-link"
                  >
                    GitHub
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </article>
            </NatureCard>
          ))}
        </div>
      </div>

      {/* Expanded project viewer */}
      {activeProject && createPortal(
        <div
          className="project-viewer-backdrop"
          onClick={closeProject}
          role="presentation"
        >
          <div
            className="project-viewer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-viewer-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="project-viewer-close"
              onClick={closeProject}
              aria-label="Close project viewer"
            >
              ×
            </button>

            <div className="project-viewer-content">
              <div className="project-viewer-heading">
                <p className="projects-eyebrow">
                  PROJECT DEEP DIVE
                </p>

                <h2 id="project-viewer-title">
                  {activeProject.title}
                </h2>

                <p>{activeProject.tagline}</p>

                <div className="project-technologies">
                  {activeProject.technologies.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
              </div>

              <section className="viewer-section">
                <span className="viewer-section-label">
                  01 / OVERVIEW
                </span>
                <h3>About the project</h3>
                <p>{activeProject.description}</p>
              </section>

              {activeProject.screenshots?.length > 0 && (
                <section className="viewer-section">
                  <span className="viewer-section-label">
                    02 / APPLICATION GALLERY
                  </span>
                  <h3>Inside the application</h3>

                  <div className="project-gallery">
                    {activeProject.screenshots.map((image, index) => (
                      <figure key={image.src}>
                        <img
                          src={image.src}
                          alt={image.alt}
                          loading="lazy"
                        />
                        <figcaption>
                          {image.caption || `Application view ${index + 1}`}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              )}

              {activeProject.demoVideo && (
                <section className="viewer-section">
                  <span className="viewer-section-label">
                    03 / PROJECT DEMONSTRATION
                  </span>
                  <h3>Watch it in action</h3>

                  <video
                    className="project-demo-video"
                    controls
                    playsInline
                    preload="metadata"
                  >
                    <source
                      src={activeProject.demoVideo}
                      type="video/mp4"
                    />
                    Your browser does not support video playback.
                  </video>
                </section>
              )}

              <section className="viewer-section">
                <span className="viewer-section-label">
                  04 / THE CHALLENGE
                </span>
                <h3>Problem statement</h3>
                <p>{activeProject.problemStatement}</p>
              </section>

              <section className="viewer-section">
                <span className="viewer-section-label">
                  05 / THE APPROACH
                </span>
                <h3>Our solution</h3>
                <p>{activeProject.solution}</p>

                <ul className="viewer-feature-list">
                  {activeProject.keyFeatures?.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </section>

              <section className="viewer-section">
                <span className="viewer-section-label">
                  06 / DEVELOPMENT
                </span>
                <h3>Development journey</h3>
                <p>{activeProject.developmentJourney}</p>
              </section>

              <section className="viewer-section">
                <span className="viewer-section-label">
                  07 / WHAT'S NEXT
                </span>
                <h3>Future scope</h3>

                <ul className="viewer-feature-list">
                  {activeProject.futureScope?.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <div className="project-viewer-actions">
                <a
                  href={activeProject.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-link primary-link"
                >
                  Visit Live Project ↗
                </a>

                <a
                  href={activeProject.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-link secondary-link"
                >
                  Explore GitHub ↗
                </a>
              </div>
            </div>
          </div>
        </div>,
         document.body
      )}
    </section>
  )
}
