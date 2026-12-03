import { useState, useEffect } from 'react'
import { useSettings } from '../context/SettingsContext'

interface DoorIntroProps {
  onComplete: () => void
}

export default function DoorIntro({ onComplete }: DoorIntroProps) {
  const { settings } = useSettings()
  const [phase, setPhase] = useState<'closed' | 'opening' | 'welcome' | 'done'>('closed')
  const primary = settings?.primary_color || '#8B6F47'
  const secondary = settings?.secondary_color || '#3E2C1C'

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('opening'), 600)
    const t2 = setTimeout(() => setPhase('welcome'), 2600)
    const t3 = setTimeout(() => setPhase('done'), 4600)
    const t4 = setTimeout(() => onComplete(), 5200)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4) }
  }, [onComplete])

  if (phase === 'done') return null

  const siteName = settings?.site_name || '3A Furnitures'

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: secondary }}
    >
      {/* Left door panel */}
      <div
        className="absolute top-0 bottom-0 left-0 w-1/2 transition-transform duration-[2000ms] ease-[cubic-bezier(0.7,0,0.3,1)]"
        style={{
          backgroundColor: primary,
          transform: phase === 'closed' ? 'translateX(0)' : 'translateX(-100%)',
          boxShadow: 'inset -10px 0 30px rgba(0,0,0,0.3)',
        }}
      >
        {/* Wood grain texture lines */}
        <div className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 18px, rgba(0,0,0,0.15) 18px, rgba(0,0,0,0.15) 20px)',
          }}
        />
        {/* Door handle */}
        <div
          className="absolute top-1/2 right-4 -translate-y-1/2 w-3 h-12 rounded-full"
          style={{ backgroundColor: '#C4A062' }}
        />
      </div>

      {/* Right door panel */}
      <div
        className="absolute top-0 bottom-0 right-0 w-1/2 transition-transform duration-[2000ms] ease-[cubic-bezier(0.7,0,0.3,1)]"
        style={{
          backgroundColor: primary,
          transform: phase === 'closed' ? 'translateX(0)' : 'translateX(100%)',
          boxShadow: 'inset 10px 0 30px rgba(0,0,0,0.3)',
        }}
      >
        <div className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 18px, rgba(0,0,0,0.15) 18px, rgba(0,0,0,0.15) 20px)',
          }}
        />
        <div
          className="absolute top-1/2 left-4 -translate-y-1/2 w-3 h-12 rounded-full"
          style={{ backgroundColor: '#C4A062' }}
        />
      </div>

      {/* Center seam glow (visible when doors open) */}
      <div
        className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-24 transition-opacity duration-1000"
        style={{
          opacity: phase === 'closed' ? 0 : 1,
          background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.15) 0%, transparent 70%)',
        }}
      />

      {/* Welcome flash text */}
      <div
        className="relative z-10 text-center transition-all duration-700"
        style={{
          opacity: phase === 'welcome' ? 1 : 0,
          transform: phase === 'welcome' ? 'scale(1)' : 'scale(0.8)',
        }}
      >
        <p
          className="text-white/70 text-sm uppercase tracking-[0.4em] mb-3"
        >
          Welcome to
        </p>
        <h1
          className="text-5xl sm:text-7xl lg:text-8xl font-bold text-white"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {siteName}
        </h1>
        <div
          className="mx-auto mt-6 h-1 rounded-full transition-all duration-1000"
          style={{
            width: phase === 'welcome' ? '120px' : '0px',
            backgroundColor: '#C4A062',
          }}
        />
      </div>
    </div>
  )
}
