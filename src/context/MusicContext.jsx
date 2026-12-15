
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'

const MusicContext = createContext(null)

const MUSIC_FILE = '/audio/portfolio-background-music.mp3'
const FADE_DURATION = 1200
const FADE_INTERVAL = 30

export function MusicProvider({ children }) {
  const [enabled, setEnabled] = useState(false)
  const [volume, setVolumeState] = useState(0.25)

  const audioRef = useRef(null)
  const fadeIntervalRef = useRef(null)
  const enabledRef = useRef(false)
  const volumeRef = useRef(0.25)

  // Create the audio instance once.
  useEffect(() => {
    const audio = new Audio(MUSIC_FILE)

    audio.loop = false
    audio.preload = 'auto'
    audio.volume = 0

    audioRef.current = audio

    const handleEnded = () => {
      enabledRef.current = false
      setEnabled(false)
    }

    audio.addEventListener('ended', handleEnded)

    return () => {
      if (fadeIntervalRef.current !== null) {
        window.clearInterval(fadeIntervalRef.current)
      }

      audio.removeEventListener('ended', handleEnded)
      audio.pause()
      audioRef.current = null
    }
  }, [])

  // Smoothly change the audio volume.
  const fadeTo = useCallback((targetVolume, onComplete) => {
    const audio = audioRef.current

    if (!audio) return

    if (fadeIntervalRef.current !== null) {
      window.clearInterval(fadeIntervalRef.current)
      fadeIntervalRef.current = null
    }

    const startVolume = audio.volume
    const startTime = Date.now()

    fadeIntervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime

      const progress = Math.min(
        elapsed / FADE_DURATION,
        1
      )

      // Smooth ease-in-out interpolation.
      const easedProgress =
        progress * progress * (3 - 2 * progress)

      audio.volume =
        startVolume +
        (targetVolume - startVolume) * easedProgress

      if (progress >= 1) {
        window.clearInterval(fadeIntervalRef.current)
        fadeIntervalRef.current = null

        audio.volume = targetVolume

        onComplete?.()
      }
    }, FADE_INTERVAL)
  }, [])

  // Start or resume background music.
  const playMusic = useCallback(async () => {
    const audio = audioRef.current

    if (!audio) return

    enabledRef.current = true
    setEnabled(true)

    if (audio.paused) {
      audio.volume = 0

      try {
        await audio.play()
      } catch {
        enabledRef.current = false
        setEnabled(false)
        return
      }
    }

    fadeTo(volumeRef.current)
  }, [fadeTo])

  // Fade out before pausing.
  const pauseMusic = useCallback(() => {
    const audio = audioRef.current

    if (!audio) return

    enabledRef.current = false
    setEnabled(false)

    if (audio.paused) return

    fadeTo(0, () => {
      audio.pause()
    })
  }, [fadeTo])

  // Toggle music manually.
  const toggleMusic = useCallback(() => {
    if (enabledRef.current) {
      pauseMusic()
    } else {
      playMusic()
    }
  }, [playMusic, pauseMusic])

  // Adjust background music volume.
  const setVolume = useCallback((nextVolume) => {
    const safeVolume = Math.min(
      Math.max(Number(nextVolume), 0),
      1
    )

    volumeRef.current = safeVolume
    setVolumeState(safeVolume)

    if (enabledRef.current) {
      fadeTo(safeVolume)
    }
  }, [fadeTo])

  return (
    <MusicContext.Provider
      value={{
        enabled,
        volume,
        setVolume,
        playMusic,
        pauseMusic,
        toggleMusic,
      }}
    >
      {children}
    </MusicContext.Provider>
  )
}

export function useMusic() {
  const context = useContext(MusicContext)

  if (!context) {
    throw new Error(
      'useMusic must be used inside MusicProvider'
    )
  }

  return context
}