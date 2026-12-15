
import { useEffect, useRef } from 'react'
import '../styles/nature-card.css'

export default function NatureCard({
  children,
  isVisible = false,
  delay = 0,
  variant = 'leaf',
  className = '',
  onRevealComplete,
}) {
  const completedRef = useRef(false)

  const finishReveal = () => {
    if (completedRef.current) return

    completedRef.current = true
    onRevealComplete?.()
  }

  useEffect(() => {
    if (!isVisible) {
      completedRef.current = false
      return
    }

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (reduceMotion) {
      finishReveal()
    }
  }, [isVisible, onRevealComplete])

  const handleAnimationEnd = (event) => {
    if (
      event.target === event.currentTarget &&
      event.animationName === 'natureCardDraw'
    ) {
      finishReveal()
    }
  }

  return (
    <div
      className={`nature-card nature-card--${variant} ${
        isVisible ? 'is-revealed' : ''
      } ${className}`}
      style={{ '--reveal-delay': `${delay}ms` }}
      onAnimationEnd={handleAnimationEnd}
    >
      {children}
    </div>
  )
}
