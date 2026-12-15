import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react'

const SoundContext = createContext(null)

// Sound files will be added to public/audio/
const SOUND_FILES = {
  nameClick: '/audio/name-leaf.mp3',
  sayHello: '/audio/say-hello.mp3',
  messagePrepared: '/audio/message-prepared.mp3',
  buttonClick: '/audio/button-click.mp3',
  navigation: '/audio/navigation.mp3',
  viewerOpen: '/audio/viewer-open.mp3',
  viewerClose: '/audio/viewer-close.mp3',
  journeyArrow: '/audio/journey-arrow.mp3',

  transitionHeroAbout: '/audio/transition-hero-about.mp3',
  transitionAboutJourney: '/audio/transition-about-journey.mp3',
  transitionJourneySkills: '/audio/transition-journey-skills.mp3',
  transitionSkillsProjects: '/audio/transition-skills-projects.mp3',
  transitionProjectsAchievements: '/audio/transition-projects-achievements.mp3',
  transitionAchievementsContact: '/audio/transition-achievements-contact.mp3',
}

export function SoundProvider({ children }) {
  const [enabled, setEnabled] = useState(false)
  const [volume, setVolume] = useState(0.4)

  const audioCache = useRef(new Map())

  const playSfx = useCallback(
    (soundName) => {
      if (!enabled) return

      const soundPath = SOUND_FILES[soundName]
      if (!soundPath) return

      let audio = audioCache.current.get(soundName)

      if (!audio) {
        audio = new Audio(soundPath)
        audio.preload = 'auto'
        audioCache.current.set(soundName, audio)
      }

      audio.volume = volume
      audio.currentTime = 0

      audio.play().catch(() => {
        // Ignore playback restrictions or unavailable audio files.
      })
    },
    [enabled, volume]
  )

  return (
    <SoundContext.Provider
      value={{
        enabled,
        setEnabled,
        volume,
        setVolume,
        playSfx,
      }}
    >
      {children}
    </SoundContext.Provider>
  )
}

export function useSound() {
  const context = useContext(SoundContext)

  if (!context) {
    throw new Error(
      'useSound must be used inside SoundProvider'
    )
  }

  return context
}