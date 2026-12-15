import { useEffect, useState } from 'react'

export default function TypingText({
  text,
  speed = 65,
  start = false,
  delay = 0,
  className = '',
  cursorClassName = 'typing-cursor',
  onComplete,
}) {
  const [displayedText, setDisplayedText] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  useEffect(() => {
    if (!start) return

    let cancelled = false
    let timer

    const type = async () => {
      setIsTyping(true)
      setDisplayedText('')

      if (delay > 0) {
        await new Promise((resolve) => {
          timer = setTimeout(resolve, delay)
        })
      }

      if (cancelled) return

      for (let i = 0; i < text.length; i++) {
        if (cancelled) return

        setDisplayedText(text.slice(0, i + 1))

        await new Promise((resolve) => {
          timer = setTimeout(resolve, speed)
        })
      }

      if (cancelled) return

      setIsTyping(false)
      onComplete?.()
    }

    type()

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [start, text, speed, delay])

  return (
    <span
      className={`${className} ${isTyping ? cursorClassName : ''}`}
      aria-label={text}
    >
      <span aria-hidden="true">{displayedText}</span>
    </span>
  )
}
