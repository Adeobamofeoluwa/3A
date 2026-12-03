import { useRef, useEffect, useState } from 'react'

interface SectionVideoBackgroundProps {
  videoUrl: string | null | undefined
  /** Fallback image URL shown when no video is set */
  fallbackImageUrl?: string | null
  /** Fallback solid color (used when neither video nor image is set) */
  fallbackColor?: string
  /** Overlay color applied over the video/image for readability */
  overlayColor?: string
  /** Extra class for the section element */
  className?: string
  children: React.ReactNode
}

/**
 * A section wrapper that renders a video background when available,
 * falling back to an image or solid color. The video only plays when
 * the section is scrolled into view and pauses when it leaves, giving
 * a smooth blend as you scroll between sections.
 */
export default function SectionVideoBackground({
  videoUrl,
  fallbackImageUrl,
  fallbackColor = '#3E2C1C',
  overlayColor = 'rgba(0,0,0,0.5)',
  className = '',
  children,
}: SectionVideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const sectionRef = useRef<HTMLDivElement>(null)
  const [videoVisible, setVideoVisible] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    const video = videoRef.current
    if (!section) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting
        setVideoVisible(visible)
        if (video) {
          if (visible) {
            video.play().catch(() => {})
          } else {
            video.pause()
          }
        }
      },
      { threshold: 0.15 }
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [videoUrl])

  return (
    <div ref={sectionRef} className={`relative overflow-hidden ${className}`}>
      {/* Video background */}
      {videoUrl && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: videoVisible ? 1 : 0.3 }}
        >
          <video
            ref={videoRef}
            src={videoUrl}
            className="w-full h-full object-cover"
            muted
            loop
            playsInline
            preload="metadata"
          />
        </div>
      )}

      {/* Image fallback (only when no video) */}
      {!videoUrl && fallbackImageUrl && (
        <div className="absolute inset-0">
          <img
            src={fallbackImageUrl}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Solid color fallback (only when no video and no image) */}
      {!videoUrl && !fallbackImageUrl && (
        <div className="absolute inset-0" style={{ backgroundColor: fallbackColor }} />
      )}

      {/* Overlay for readability */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: overlayColor }}
      />

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  )
}
