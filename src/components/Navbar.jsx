import { useEffect, useState } from 'react'
import { useSound } from '../context/SoundContext'
import { useMusic } from '../context/MusicContext'
const links = [
  { label: 'About', id: 'about' },
  { label: 'Journey', id: 'journey' },
  { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects' },
  { label: 'Achievements', id: 'achievements' },
  { label: 'Contact', id: 'contact' },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [soundPanelOpen, setSoundPanelOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('hero')
  const [musicPanelOpen, setMusicPanelOpen] = useState(false)
  const { enabled, setEnabled, volume, setVolume, playSfx } = useSound()

  const closeMenu = () => setMenuOpen(false)
  const handleNavigation = () => {
  playSfx('navigation')
  closeMenu()
}
  const {
  enabled: musicEnabled,
  volume: musicVolume,
  setVolume: setMusicVolume,
  toggleMusic,
} = useMusic()

  // Compact navbar after scrolling.
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40)
    }

    handleScroll()

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // Detect the currently visible portfolio section.
  useEffect(() => {
    const sections = [
      'hero',
      ...links.map((link) => link.id),
    ]
      .map((id) => document.getElementById(id))
      .filter(Boolean)

    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => b.intersectionRatio - a.intersectionRatio
          )

        if (visibleSections.length > 0) {
          setActiveSection(visibleSections[0].target.id)
        }
      },
      {
        rootMargin: '-25% 0px -60% 0px',
        threshold: [0, 0.15, 0.3, 0.5],
      }
    )

    sections.forEach((section) => observer.observe(section))

    return () => observer.disconnect()
  }, [])

  // Close menus and sound panel using Escape.
  useEffect(() => {
  if (!menuOpen && !soundPanelOpen && !musicPanelOpen) return

  const handleEscape = (event) => {
    if (event.key === 'Escape') {
      closeMenu()
      setSoundPanelOpen(false)
      setMusicPanelOpen(false)
    }
  }

  window.addEventListener('keydown', handleEscape)

  return () => {
    window.removeEventListener('keydown', handleEscape)
  }
}, [menuOpen, soundPanelOpen, musicPanelOpen])

  return (
    <header className={`navbar theme-${activeSection} ${scrolled ? 'scrolled' : ''}`}>

      {/* Botanical logo */}
      <a
        className="nav-logo"
        href="#hero"
        aria-label="Go to home"
        onClick={handleNavigation}
      >
        <span className="nav-logo-letter">P</span>
        <span className="nav-logo-dot">.</span>
        <span className="nav-logo-leaf" aria-hidden="true">✦</span>
      </a>

      {/* Main navigation */}
      <nav
        id="primary-navigation"
        className={`nav-links ${menuOpen ? 'open' : ''}`}
        aria-label="Main navigation"
      >
        {links.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            className={
              activeSection === link.id ? 'active' : ''
            }
            aria-current={
              activeSection === link.id ? 'location' : undefined
            }
            onClick={handleNavigation}
          >
            {link.label}
          </a>
        ))}
      </nav>

      {/* Explore CTA */}
      <a
        className="nav-cta"
        href="#projects"
        onClick={handleNavigation}
      >
        <span>Explore Work</span>
        <span className="nav-cta-arrow">↗</span>
      </a>
      <div className='audio-controls'>
      {/* Global SFX control */}
      <div className="sound-control">
        <button
          className={`sound-control-button ${enabled ? 'sound-enabled' : ''}`}
          type="button"
          aria-label="Sound effects settings"
          aria-expanded={soundPanelOpen}
          aria-controls="sound-settings-panel"
          onClick={() => {
  playSfx('buttonClick')
  setSoundPanelOpen((previous) => !previous)
}}
        >
          <span className="sound-control-icon" aria-hidden="true">
            {enabled ? '♫' : '♪'}
          </span>
          <span className="sound-control-label">SFX</span>
          <span className={`sound-status-dot ${enabled ? 'active' : ''}`} />
        </button>

        {soundPanelOpen && (
          <div
            className="sound-settings-panel"
            id="sound-settings-panel"
          >
            <div className="sound-panel-heading">
              <span>Sound Effects</span>
              <span className={`sound-panel-status ${enabled ? 'active' : ''}`}>
                {enabled ? 'ON' : 'OFF'}
              </span>
            </div>

            <button
              className={`sound-toggle-button ${enabled ? 'active' : ''}`}
              type="button"
              role="switch"
              aria-checked={enabled}
             onClick={() => {
  playSfx('buttonClick')
  setEnabled((previous) => !previous)
}}
            >
              <span>{enabled ? 'Sound Effects On' : 'Sound Effects Off'}</span>
              <span className="sound-toggle-track">
                <span className="sound-toggle-thumb" />
              </span>
            </button>

            <div className="sound-volume-control">
              <div className="sound-volume-heading">
                <label htmlFor="sfx-volume">Volume</label>
                <span>{Math.round(volume * 100)}%</span>
              </div>

              <input
                id="sfx-volume"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(event) => setVolume(Number(event.target.value))}
                disabled={!enabled}
              />
            </div>

            <p className="sound-panel-note">
              Control the sound effects throughout the portfolio.
            </p>
          </div>
        )}
      </div>

      {/* Global Background Music control */}
<div className="sound-control music-control">
  <button
    className={`sound-control-button music-control-button ${
      musicEnabled ? 'sound-enabled' : ''
    }`}
    type="button"
    aria-label="Background music settings"
    aria-expanded={musicPanelOpen}
    aria-controls="music-settings-panel"
    onClick={() => {
      playSfx('buttonClick')
      setMusicPanelOpen((previous) => !previous)
    }}
  >
    <span className="sound-control-icon" aria-hidden="true">
      {musicEnabled ? '♫' : '♪'}
    </span>

    <span className="sound-control-label">MUSIC</span>

    <span
      className={`sound-status-dot ${
        musicEnabled ? 'active' : ''
      }`}
    />
  </button>

  {musicPanelOpen && (
    <div
      className="sound-settings-panel music-settings-panel"
      id="music-settings-panel"
    >
      <div className="sound-panel-heading">
        <span>Background Music</span>

        <span className={`sound-panel-status ${
          musicEnabled ? 'active' : ''
        }`}>
          {musicEnabled ? 'ON' : 'OFF'}
        </span>
      </div>

      <button
        className={`sound-toggle-button ${
          musicEnabled ? 'active' : ''
        }`}
        type="button"
        role="switch"
        aria-checked={musicEnabled}
        onClick={() => {
          playSfx('buttonClick')
          toggleMusic()
        }}
      >
        <span>
          {musicEnabled ? 'Music On' : 'Music Off'}
        </span>

        <span className="sound-toggle-track">
          <span className="sound-toggle-thumb" />
        </span>
      </button>

      <div className="sound-volume-control">
        <div className="sound-volume-heading">
          <label htmlFor="music-volume">Music Volume</label>
          <span>{Math.round(musicVolume * 100)}%</span>
        </div>

        <input
          id="music-volume"
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={musicVolume}
          onChange={(event) =>
            setMusicVolume(Number(event.target.value))
          }
          disabled={!musicEnabled}
        />
      </div>

      <p className="sound-panel-note">
        Enjoy the atmosphere with Meanwhile by Scott Buckley.
      </p>
    </div>
  )}
</div>
</div>

      {/* Mobile menu */}
      <button
        className={`menu-toggle ${menuOpen ? 'active' : ''}`}
        type="button"
        aria-label={
          menuOpen ? 'Close navigation menu' : 'Open navigation menu'
        }
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onClick={() => {
  playSfx('buttonClick')
  setMenuOpen((previous) => !previous)
}}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

    </header>
  )
}

export default Navbar