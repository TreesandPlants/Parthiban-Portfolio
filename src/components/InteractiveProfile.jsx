import { useRef } from 'react'
import '../styles/interactive-profile.css'

export default function InteractiveProfile() {
  const cardRef = useRef(null)

  function handlePointerMove(event) {
    const card = cardRef.current
    if (!card) return

    const rect = card.getBoundingClientRect()

    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    const centerX = rect.width / 2
    const centerY = rect.height / 2

    const rotateY = ((x - centerX) / centerX) * 8
    const rotateX = -((y - centerY) / centerY) * 8

    card.style.setProperty('--rotate-x', `${rotateX}deg`)
    card.style.setProperty('--rotate-y', `${rotateY}deg`)

    card.style.setProperty('--mouse-x', `${x}px`)
    card.style.setProperty('--mouse-y', `${y}px`)
  }

  function handlePointerLeave() {
    const card = cardRef.current
    if (!card) return

    card.style.setProperty('--rotate-x', '0deg')
    card.style.setProperty('--rotate-y', '0deg')
  }

  return (
    <div className="profile-stage">
      <div
        ref={cardRef}
        className="profile-card"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div className="profile-glow" />
        <div className="profile-image-wrap">
          <img
            src="/images/profile-cutout.png"
            alt="My profile"
            className="profile-image"
          />
        </div>

        <div className="profile-card-shine" />
        <div className="profile-card-border" />
      </div>
    </div>
  )
}
