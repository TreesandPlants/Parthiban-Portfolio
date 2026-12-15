import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import HTMLFlipBook from 'react-pageflip'
import { Document, Page, pdfjs } from 'react-pdf'

import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'
import '../styles/resume-flipbook.css'

// Vite loads the matching PDF.js worker.
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker

const RESUME_URL = '/documents/Parthiban_Resume.pdf'

export default function ResumeFlipbook({ onClose, triggerRef }) {
  const bookRef = useRef(null)
  const closeButtonRef = useRef(null)

  const [numPages, setNumPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [loadingError, setLoadingError] = useState(false)

  // Lock background scrolling and manage keyboard/focus.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)

      // Return keyboard focus to the button that opened the viewer.
      triggerRef?.current?.focus()
    }
  }, [onClose, triggerRef])

  const handlePrevious = () => {
    bookRef.current?.pageFlip()?.flipPrev()
  }

  const handleNext = () => {
    bookRef.current?.pageFlip()?.flipNext()
  }

  const handleFlip = (event) => {
    setCurrentPage(event.data + 1)
  }

  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      className="resume-viewer-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Resume flipbook viewer"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div className="resume-viewer">

        {/* Viewer header */}
        <header className="resume-viewer-header">
          <div className="resume-viewer-heading">
            <span className="resume-viewer-eyebrow">
              PROFESSIONAL PROFILE
            </span>
            <h2>My Resume</h2>
          </div>

          <div className="resume-viewer-actions">
            <a
              href={RESUME_URL}
              download="Parthiban_Resume.pdf"
              className="resume-download-btn"
            >
              <span>↓</span> Download Resume
            </a>

            <button
              ref={closeButtonRef}
              type="button"
              className="resume-viewer-close"
              onClick={onClose}
              aria-label="Close resume viewer"
            >
              ×
            </button>
          </div>
        </header>

        {/* Flipbook area */}
        <main className="resume-book-area">
          {loadingError ? (
            <div className="resume-loading-message">
              Unable to load the resume. Please check that the PDF is
              available in the public/documents folder.
            </div>
          ) : (
            <Document
              file={RESUME_URL}
              onLoadSuccess={({ numPages: total }) => {
                setNumPages(total)
                setLoadingError(false)
              }}
              onLoadError={() => setLoadingError(true)}
              loading={
                <div className="resume-loading-message">
                  Preparing your resume...
                </div>
              }
              error={
                <div className="resume-loading-message">
                  Unable to open the resume PDF.
                </div>
              }
            >
              {numPages > 0 && (
                <HTMLFlipBook
  ref={bookRef}
  width={520}
  height={735}
  size="stretch"
  minWidth={400}
  maxWidth={600}
  minHeight={424}
  maxHeight={735}
  drawShadow
  flippingTime={800}
  usePortrait
  startPage={0}
  showCover={false}
  mobileScrollSupport={false}
  maxShadowOpacity={0.35}
  onFlip={handleFlip}
  className="resume-flipbook"
>
                  {Array.from({ length: numPages }, (_, index) => (
                    <div className="resume-book-page" key={index}>
                      <div className="resume-page-decoration">
                        <span className="resume-leaf">✦</span>
                        <span>PARTHIBAN · RESUME</span>
                      </div>

                      <Page
                        pageNumber={index + 1}
                        width={480}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                      />

                      <div className="resume-page-number">
                        {index + 1}
                      </div>
                    </div>
                  ))}
                </HTMLFlipBook>
              )}
            </Document>
          )}
        </main>

        {/* Manual navigation */}
        <footer className="resume-viewer-footer">
          <button
            type="button"
            className="resume-page-control"
            onClick={handlePrevious}
            disabled={currentPage <= 1}
          >
            ← Previous
          </button>

          <span className="resume-page-counter">
            {numPages > 0
              ? `PAGE ${currentPage} OF ${numPages}`
              : 'LOADING PAGES'}
          </span>

          <button
            type="button"
            className="resume-page-control"
            onClick={handleNext}
            disabled={currentPage >= numPages || numPages === 0}
          >
            Next →
          </button>
        </footer>

        <p className="resume-viewer-hint">
          Turn pages manually to explore the resume
        </p>

      </div>
    </div>,
    document.body
  )
}