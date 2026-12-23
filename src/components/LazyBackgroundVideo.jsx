import { forwardRef, useEffect, useRef, useState } from 'react'

const LazyBackgroundVideo = forwardRef(function LazyBackgroundVideo(
  {
    src,
    className = '',
    poster,
    rootMargin = '300px',
  },
  forwardedRef
) {
  const internalRef = useRef(null)

  const [shouldLoad, setShouldLoad] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  // Keep both the internal and parent refs connected
  const setVideoRef = (element) => {
    internalRef.current = element

    if (typeof forwardedRef === 'function') {
      forwardedRef(element)
    } else if (forwardedRef) {
      forwardedRef.current = element
    }
  }

  // Detect when the video approaches or leaves the viewport
  useEffect(() => {
    const video = internalRef.current

    if (!video) return

    if (!('IntersectionObserver' in window)) {
      setShouldLoad(true)
      setIsVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting
        console.log('Lazy video observer:', {
  src,
  isIntersecting: visible,
})

        if (visible) {
          setShouldLoad(true)
        }

        setIsVisible(visible)
      },
      {
        rootMargin,
        threshold: 0,
      }
    )

    observer.observe(video)

    return () => observer.disconnect()
  }, [rootMargin])

  // Play only when visible and loaded; pause when off-screen
  useEffect(() => {
    const video = internalRef.current
    console.log('Lazy video state:', {
  src,
  shouldLoad,
  isVisible,
  videoExists: Boolean(video),
  currentSrc: video?.currentSrc,
})

    if (!video) return

    if (isVisible && shouldLoad) {
      video.play().catch(() => {
        // Browser may prevent playback; autoplay can retry when permitted.
      })
    } else {
      video.pause()
    }
  }, [isVisible, shouldLoad])

  return (
    <video
      ref={setVideoRef}
      className={className}
      src={shouldLoad ? src : undefined}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
    />
  )
})

export default LazyBackgroundVideo