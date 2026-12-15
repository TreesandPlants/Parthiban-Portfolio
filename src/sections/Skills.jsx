import { useState } from 'react'
import {
  FaFileExcel,
  FaDatabase,
  FaPython,
  FaHtml5,
  FaCss3Alt,
  FaJs,
  FaReact,
  FaComments,
  FaLightbulb,
  FaUsers,
} from 'react-icons/fa'
import NatureCard from '../components/NatureCard'
import TypingText from '../components/TypingText'
import { skills } from '../data/skillsData'
import useSectionAnimation from '../hooks/useSectionAnimation'
import '../styles/skills.css'
import { useSound } from '../context/SoundContext'

const skillDetails = {
  Excel: {
    icon: FaFileExcel,
    description:
      'Working with spreadsheets, organizing information, using formulas, and exploring data through charts and reports.',
  },
  SQL: {
    icon: FaDatabase,
    description:
      'Using SQL concepts to retrieve, filter, organize, and analyze structured data from databases.',
  },
  Python: {
    icon: FaPython,
    description:
      'Using Python for programming, data processing, automation, and exploring analytical solutions.',
  },
  HTML: {
    icon: FaHtml5,
    description:
      'Building structured and accessible web pages using semantic HTML elements.',
  },
  CSS: {
    icon: FaCss3Alt,
    description:
      'Creating responsive layouts, visual effects, animations, and polished interfaces.',
  },
  JavaScript: {
    icon: FaJs,
    description:
      'Adding interactivity and dynamic functionality to web applications.',
  },
  React: {
    icon: FaReact,
    description:
      'Building reusable components and interactive user interfaces with React.',
  },
  Communication: {
    icon: FaComments,
    description:
      'Sharing ideas clearly, listening to different perspectives, and communicating effectively in a team.',
  },
  'Problem Solving': {
    icon: FaLightbulb,
    description:
      'Breaking complex challenges into manageable steps and exploring practical solutions.',
  },
  Teamwork: {
    icon: FaUsers,
    description:
      'Collaborating with others, sharing responsibilities, and contributing towards common goals.',
  },
}

const categoryDescriptions = {
  'Data Analysis':
    'Turning raw information into meaningful insights.',
  'Web Development':
    'Building interactive and responsive digital experiences.',
  'Soft Skills':
    'The human skills that support effective collaboration.',
}

export default function Skills() {
  const { playSfx } = useSound()
  const { sectionRef, isVisible } = useSectionAnimation()
const [activeSkill, setActiveSkill] = useState(null)

const handleSkillClick = (skillName) => {
  playSfx('buttonClick')

  setActiveSkill((current) =>
    current === skillName ? null : skillName
  )
}

const [typing, setTyping] = useState({
  heading: false,
  expertise: false,
  intro: false,
})

const [showCards, setShowCards] = useState(false)
const [revealedCards, setRevealedCards] = useState({})
const [cardDescriptions, setCardDescriptions] = useState({})
const [logosReady, setLogosReady] = useState({})

  return (
    <section
      ref={sectionRef}
      className={`skills-section ${isVisible ? 'is-visible' : ''}`}
      id="skills"
    >
      
{/* Layer 1: Floating underwater particles */}
<video
  className="skills-video skills-video--particles"
  autoPlay
  muted
  loop
  playsInline
  preload="metadata"
  aria-hidden="true"
>
  <source
    src="/videos/underwater-particles.mp4"
    type="video/mp4"
  />
</video>

{/* Layer 2: Moving underwater light patterns */}
<video
  className="skills-video skills-video--caustics"
  autoPlay
  muted
  loop
  playsInline
  preload="metadata"
  aria-hidden="true"
>
  <source
    src="/videos/underwater-caustics.mp4"
    type="video/mp4"
  />
</video>

<div className="skills-overlay" />


      <div className="skills-overlay" />

      <div className="skills-content">
       <div className="skills-heading">
  <p className="skills-eyebrow">
    <TypingText
      text="WHAT I BRING TO THE TABLE"
      start={isVisible}
      onComplete={() =>
        setTyping((prev) => ({ ...prev, heading: true }))
      }
    />
  </p>

  <h2>
    <TypingText
      text="Skills & "
      start={typing.heading}
      onComplete={() =>
        setTyping((prev) => ({ ...prev, expertise: true }))
      }
    />
    <span>
      <TypingText
        text="Expertise"
        start={typing.expertise}
        onComplete={() =>
          setTyping((prev) => ({ ...prev, intro: true }))
        }
      />
    </span>
  </h2>

  <p>
    <TypingText
      text="A combination of analytical thinking, technical knowledge, and interpersonal skills that help me turn ideas into impact."
      start={typing.intro}
      speed={22}
      onComplete={() => setShowCards(true)}
    />
  </p>
</div>

        <div className="skills-grid">
  {skills.map((group, groupIndex) => (
    <NatureCard
      key={group.category}
      isVisible={showCards}
      delay={groupIndex * 180}
      variant="leaf"
      className="skill-nature-card"
      onRevealComplete={() =>
        setRevealedCards((prev) => ({
          ...prev,
          [group.category]: true,
        }))
      }
    >
      <article className="skill-card">
        <div className="skill-card-content">
          <span className="skill-card-number">
            0{groupIndex + 1}
          </span>

          <h3>
            <TypingText
              text={group.category}
              start={!!revealedCards[group.category]}
              onComplete={() =>
                setCardDescriptions((prev) => ({
                  ...prev,
                  [group.category]: true,
                }))
              }
            />
          </h3>

          <p className="skill-category-description">
            <TypingText
              text={categoryDescriptions[group.category]}
              start={!!cardDescriptions[group.category]}
              speed={25}
              onComplete={() =>
                setLogosReady((prev) => ({
                  ...prev,
                  [group.category]: true,
                }))
              }
            />
          </p>

          <div
            className={`skill-orbit ${
              logosReady[group.category] ? 'is-ready' : ''
            }`}
          >
            {group.items.map((skill, skillIndex) => {
              const skillInfo = skillDetails[skill.name]
              const SkillIcon = skillInfo.icon
              const isActive = activeSkill === skill.name

              return (
                <button
                  type="button"
                  className={`skill-logo ${
                    isActive ? 'active' : ''
                  }`}
                  key={skill.name}
                  onClick={() => handleSkillClick(skill.name)}
                  aria-expanded={isActive}
                  style={{ '--logo-index': skillIndex }}
                  title={`Explore ${skill.name}`}
                >
                  <span className="skill-logo-icon">
                    <SkillIcon />
                  </span>

                  <span className="skill-logo-name">
                    {skill.name}
                  </span>
                </button>
              )
            })}
          </div>
          
<div
  className={`skill-detail ${
    group.items.some(
      (skill) => skill.name === activeSkill
    )
      ? 'show'
      : ''
  }`}
>
  {group.items
    .filter((skill) => skill.name === activeSkill)
    .map((skill) => {
      const SkillIcon = skillDetails[skill.name].icon

      return (
        <div
          className="skill-detail-content"
          key={skill.name}
        >
          <span className="skill-detail-icon">
            <SkillIcon />
          </span>

          <div>
            <h4>{skill.name}</h4>
            <p>{skillDetails[skill.name].description}</p>
          </div>
        </div>
      )
    })}
</div>

          {/* Keep your existing expandable skill-detail JSX here */}
        </div>
      </article>
    </NatureCard>
  ))}
</div>

        <p className="skills-hint">
          <span>✦</span> Select a floating logo to explore
          each skill
        </p>
      </div>

      <a href="#projects" className="skills-scroll">
        <span>EXPLORE MY PROJECTS</span>
        <div className="skills-scroll-line" />
      </a>
    </section>
  )
}
