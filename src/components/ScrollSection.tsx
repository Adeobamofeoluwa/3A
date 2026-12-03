import { useEffect, useRef, type ReactNode, type CSSProperties } from 'react'

interface ScrollSectionProps {
  id?: string
  className?: string
  children: ReactNode
  style?: CSSProperties
}

/**
 * Makes a page section feel like a "slide": as it scrolls into view its
 * content rises and brightens, and once it fills the viewport it locks
 * in place until the next section takes over. Used on every section
 * EXCEPT the products/gallery grid, which scrolls freely.
 */
export default function ScrollSection({ id, className, children, style }: ScrollSectionProps) {
  const ref = useRef<HTMLElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = ref.current
    const inner = innerRef.current
    if (!section || !inner) return

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          inner.classList.add('scroll-section-in')
          section.classList.add('scroll-section-active')
        } else if (entry.boundingClientRect.top > 0) {
          // Only reset when the section is below the viewport again,
          // so it doesn't flicker while scrolling up through it.
          inner.classList.remove('scroll-section-in')
          section.classList.remove('scroll-section-active')
        }
      },
      { threshold: 0.15 }
    )
    io.observe(section)
    return () => io.disconnect()
  }, [])

  return (
    <section
      ref={ref}
      id={id}
      style={style}
      className={`scroll-section ${className || ''}`}
    >
      <div ref={innerRef} className="scroll-section-inner">
        {children}
      </div>
    </section>
  )
}
