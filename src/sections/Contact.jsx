import { useEffect, useRef, useState } from 'react'
import { FaLinkedin, FaGithub } from 'react-icons/fa'
import NatureCard from '../components/NatureCard'
import TypingText from '../components/TypingText'
import '../styles/contact.css'
import { useSound } from '../context/SoundContext'

const CONTACT_EMAIL = 'YOUR_EMAIL@example.com'

const contactLinks = [
  {
    label: 'LinkedIn',
    value: 'Connect professionally',
    href: 'https://www.linkedin.com/in/parthiban-duraisamy-b73641341/',
    icon: FaLinkedin,
    className: 'linkedin',
    action: 'View Profile',
  },
  {
    label: 'GitHub',
    value: 'Explore my projects',
    href: 'https://github.com/TreesandPlants',
    icon: FaGithub,
    className: 'github',
    action: 'View Repositories',
  },
]


export default function Contact() {
const { playSfx } = useSound()
const [isVisible, setIsVisible] = useState(false)
const [eyebrowComplete, setEyebrowComplete] = useState(false)
const [firstLineComplete, setFirstLineComplete] = useState(false)
const [headingComplete, setHeadingComplete] = useState(false)
const [introComplete, setIntroComplete] = useState(false)
const [formRevealed, setFormRevealed] = useState(false)
const [quoteRevealed, setQuoteRevealed] = useState(false)
const [notification, setNotification] = useState({
  visible: false,
  title: '',
  message: '',
  caption: '',
  type: 'success',
})

const [messagePrepared, setMessagePrepared] = useState(false)

const notificationTimer = useRef(null)
  const videoRef = useRef(null)
  const sectionRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    const section = sectionRef.current

    if (!video || !section) return

    const observer = new IntersectionObserver(
      ([entry]) => {
  setIsVisible(entry.isIntersecting)

  if (entry.isIntersecting) {
    video.play().catch(() => {})
  } else {
    video.pause()
  }
},
      { threshold: 0.1 }
    )

    observer.observe(section)

    return () => observer.disconnect()
  }, [])

  const showNotification = (title, message, caption, type = 'success') => {
  clearTimeout(notificationTimer.current)

  setNotification({
    visible: true,
    title,
    message,
    caption,
    type,
  })

  notificationTimer.current = setTimeout(() => {
    setNotification((previous) => ({
      ...previous,
      visible: false,
    }))
  }, 4000)
}

const handleCopyEmail = async () => {
  try {
    await navigator.clipboard.writeText(CONTACT_EMAIL)

    // Play sound after successful email copy
    playSfx('sayHello')

    showNotification(
      'Email address copied!',
      'Your email address is ready to paste. Let’s connect!',
      'A little connection goes a long way.'
    )
  } catch {
    showNotification(
      'Unable to copy email',
      'Please check your browser clipboard permissions.',
      'You can try again or contact me another way.',
      'error'
    )
  }
}
useEffect(() => {
  return () => clearTimeout(notificationTimer.current)
}, [])

  
const handleSubmit = (event) => {
  event.preventDefault()

  const formData = new FormData(event.currentTarget)

  const name = formData.get('name')
  const email = formData.get('email')
  const subject = formData.get('subject')
  const message = formData.get('message')

  const mailSubject = encodeURIComponent(subject)
  const mailBody = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
  )

  setMessagePrepared(true)

  // Play sound when the email draft is prepared
  playSfx('messagePrepared')

  showNotification(
    'Message prepared!',
    'Your email draft is ready in your email application.',
    'Thank you for taking the time to connect.'
  )

  window.location.href =
    `mailto:${CONTACT_EMAIL}?subject=${mailSubject}&body=${mailBody}`
}

  return (
    
<section
  className={`contact-section ${isVisible ? 'is-visible' : ''}`}
  id="contact"
  ref={sectionRef}
>
  <video
    ref={videoRef}
    className="contact-video"
    autoPlay
    muted
    loop
    playsInline
    preload="metadata"
    aria-hidden="true"
  >
    <source src="/videos/dark-forest-contact.mp4" type="video/mp4" />
  </video>

  <div className="contact-overlay" />
  {/* Nature-inspired notification */}
<div
  className={`contact-notification ${
    notification.visible ? 'show' : ''
  } ${notification.type === 'error' ? 'notification-error' : ''}`}
  role="status"
  aria-live="polite"
>
  <div className="notification-icon">
    {notification.type === 'success' ? '✓' : '!'}
  </div>

  <div className="notification-content">
    <strong>{notification.title}</strong>
    <p>{notification.message}</p>
    <span>{notification.caption}</span>
  </div>

  <span className="notification-leaf" aria-hidden="true">✦</span>
</div>

  <div className="contact-content">

    {/* Heading */}
    <div className="contact-heading">
      <p className="contact-eyebrow">
        <TypingText
          text="LET'S CONNECT"
          start={isVisible}
          onComplete={() => setEyebrowComplete(true)}
        />
      </p>

      <h2>
        <TypingText
          text="Every Great Idea"
          start={eyebrowComplete}
          onComplete={() => setFirstLineComplete(true)}
        />
        <br />
        <span>
          <TypingText
            text="Starts Somewhere."
            start={firstLineComplete}
            onComplete={() => setHeadingComplete(true)}
          />
        </span>
      </h2>

      <p className="contact-description">
        <TypingText
          text="I'm always interested in learning, exploring new technologies, and connecting with people who enjoy building meaningful ideas."
          start={headingComplete}
          speed={22}
          onComplete={() => setIntroComplete(true)}
        />
      </p>
    </div>

    <div className="contact-main">

      {/* Left panel */}
      <div className="contact-left">

        <NatureCard
          isVisible={introComplete}
          variant="leaf"
          className="contact-nature-card"
        >
          <div className="contact-intro-card">
            <span className="contact-small-label">
              HAVE A PROJECT OR AN IDEA?
            </span>

            <h3>
              Let's create something
              <br />
              meaningful together.
            </h3>

            <p>
              Whether it's technology, data, or sustainability,
              I'm always open to meaningful conversations
              and new opportunities to learn and collaborate.
            </p>

            <button
  type="button"
  className="contact-cta"
  onClick={handleCopyEmail}
>
  Say Hello <span>↗</span>
</button>
          </div>
        </NatureCard>

        <div className="contact-socials">
          <p className="contact-social-label">
            FIND ME AROUND THE WEB
          </p>

          <div className="contact-social-grid">
            {contactLinks.map((link, index) => {
              const SocialIcon = link.icon

              return (
                <NatureCard
                  key={link.label}
                  isVisible={introComplete}
                  delay={index * 180}
                  variant="leaf"
                  className="contact-social-nature"
                >
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`contact-social-card ${link.className}`}
                  >
                    <div className="contact-social-icon">
                      <SocialIcon />
                    </div>

                    <h4>{link.label}</h4>
                    <p>{link.value}</p>

                    <span className="contact-social-action">
                      {link.action} ↗
                    </span>
                  </a>
                </NatureCard>
              )
            })}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <NatureCard
        isVisible={introComplete}
        delay={250}
        variant="leaf"
        className="contact-nature-card"
        onRevealComplete={() => setFormRevealed(true)}
      >
        <div className="contact-form-card">
          <div className="contact-form-heading">
            <span className="contact-small-label">
              SEND A MESSAGE
            </span>

            <h3>Let's talk.</h3>

            <p>
              Have something in mind? Write a message below.
            </p>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-form-row">
              <label>
                Your Name
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  autoComplete="name"
                  required
                />
              </label>

              <label>
                Your Email
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                />
              </label>
            </div>

            <label>
              Subject
              <input
                type="text"
                name="subject"
                placeholder="What would you like to discuss?"
                required
              />
            </label>

            <label>
              Your Message
              <textarea
                name="message"
                rows="5"
                placeholder="Write your message here..."
                required
              />
            </label>

            <button
  type="submit"
  className={`contact-submit ${
    messagePrepared ? 'message-prepared' : ''
  }`}
>
  {messagePrepared ? (
    <>
      Message Prepared <span>✓</span>
    </>
  ) : (
    <>
      Send Message <span>↗</span>
    </>
  )}
</button>
          </form>
        </div>
      </NatureCard>
    </div>

    {/* Closing quote */}
    <NatureCard
      isVisible={formRevealed}
      delay={200}
      variant="leaf"
      className="contact-quote-nature"
      onRevealComplete={() => setQuoteRevealed(true)}
    >
      <div className="contact-quote">
        <span className="contact-quote-mark">“</span>

        <blockquote>
          <TypingText
            text="Every idea is a seed. Every effort helps it grow. Every creation can make a difference."
            start={quoteRevealed}
            speed={28}
          />
        </blockquote>

        <span className="contact-quote-caption">
          — THE JOURNEY CONTINUES —
        </span>
      </div>
    </NatureCard>
  </div>

  <footer className="contact-footer">
  <div className="footer-bottom">
    <p>© {new Date().getFullYear()} Parthiban Portfolio</p>

    <p>Designed with purpose. Built with passion.</p>
  </div>

  <button
    type="button"
    className="back-to-top"
    onClick={() =>
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    }
    aria-label="Back to top"
  >
    <span className="back-to-top-icon">↑</span>

    <span className="back-to-top-text">
      <strong>Back to the beginning</strong>
      <small>Every journey starts somewhere</small>
    </span>

    <span className="back-to-top-leaf">✦</span>
  </button>
</footer>
</section>
  )
}
