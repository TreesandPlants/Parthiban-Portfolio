
import { useEffect } from 'react'
import { createPortal } from 'react-dom'

import '../styles/certificate-viewer.css'

export default function CertificateViewer({
  certificate,
  onClose,
  triggerRef,
}) {
  const { title, organization, certificate: file, certificateFormat } =
    certificate

  useEffect(() => {
    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)

      requestAnimationFrame(() => {
        triggerRef?.current?.focus()
      })
    }
  }, [onClose, triggerRef])

  const isPdf = certificateFormat === 'pdf'

  return createPortal(
    <div
      className="certificate-viewer"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} certificate`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div className="certificate-viewer-panel">
        <header className="certificate-viewer-header">
          <div className="certificate-viewer-heading">
            <span className="certificate-viewer-eyebrow">
              ACHIEVEMENT • {organization}
            </span>

            <h2>{title}</h2>

            <p>
              {isPdf ? 'PDF Certificate' : 'JPG Certificate'}
            </p>
          </div>

          <button
            type="button"
            className="certificate-close"
            onClick={onClose}
            aria-label="Close certificate viewer"
          >
            ×
          </button>
        </header>

        <div className="certificate-viewer-content">
          {isPdf ? (
            <iframe
              className="certificate-pdf-preview"
              src={file}
              title={`${title} PDF certificate`}
            />
          ) : (
            <div className="certificate-image-container">
              <img
                src={file}
                alt={`${title} certificate issued by ${organization}`}
              />
            </div>
          )}
        </div>

        <footer className="certificate-viewer-footer">
          <span>
            <span className="certificate-status-dot" />
            Certificate preview
          </span>

          <a
            href={file}
            download
            className="certificate-download"
          >
            <span aria-hidden="true">↓</span>
            Download {isPdf ? 'PDF' : 'JPG'}
          </a>
        </footer>
      </div>
    </div>,
    document.body
  )
}
