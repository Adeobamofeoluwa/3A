import { useRef, type ReactNode, type CSSProperties } from 'react'

interface TiltCardProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

/**
 * Product card wrapper with a 3D tilt effect: the card rotates toward
 * the pointer with a moving light sheen, and springs back flat on
 * leave. Touch devices get a gentle floating animation instead.
 */
export default function TiltCard({ children, className, style }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  function handleMove(e: React.PointerEvent) {
    const el = ref.current
    if (!el || e.pointerType === 'touch') return
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(12px)`
    el.style.setProperty('--sheen-x', `${(x + 0.5) * 100}%`)
    el.style.setProperty('--sheen-y', `${(y + 0.5) * 100}%`)
  }

  function handleLeave() {
    const el = ref.current
    if (!el) return
    el.style.transform = ''
  }

  return (
    <div className="tilt-card-wrap">
      <div
        ref={ref}
        className={`tilt-card ${className || ''}`}
        style={style}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        {children}
      </div>
    </div>
  )
}
