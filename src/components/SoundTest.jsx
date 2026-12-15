
import { useSound } from '../context/SoundContext'

const testSounds = [
  { label: 'Name Leaf', id: 'nameClick' },
  { label: 'Button Click', id: 'buttonClick' },
  { label: 'Navigation', id: 'navigation' },
  { label: 'Say Hello', id: 'sayHello' },
  { label: 'Message Prepared', id: 'messagePrepared' },
]

function SoundTest() {
  const { enabled, setEnabled, volume, setVolume, playSfx } = useSound()

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '20px',
        zIndex: 2000,
        width: '230px',
        padding: '16px',
        borderRadius: '14px',
        background: 'rgba(10, 30, 25, 0.94)',
        border: '1px solid rgba(169, 214, 173, 0.4)',
        color: '#eff8ed',
      }}
    >
      <h3 style={{ margin: '0 0 12px' }}>SFX Test Panel</h3>

      <button
        type="button"
        onClick={() => setEnabled((previous) => !previous)}
      >
        SFX: {enabled ? 'ON' : 'OFF'}
      </button>

      <p>Volume: {Math.round(volume * 100)}%</p>

      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={volume}
        onChange={(event) => setVolume(Number(event.target.value))}
        style={{ width: '100%' }}
      />

      {testSounds.map((sound) => (
        <button
          key={sound.id}
          type="button"
          disabled={!enabled}
          onClick={() => playSfx(sound.id)}
          style={{
            display: 'block',
            width: '100%',
            marginTop: '8px',
            padding: '8px',
            cursor: enabled ? 'pointer' : 'not-allowed',
          }}
        >
          Play {sound.label}
        </button>
      ))}
    </div>
  )
}

export default SoundTest