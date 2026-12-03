import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'
import { supabase } from '../lib/supabase'
import { Lock, Mail, ArrowLeft, Loader2, Eye, EyeOff, UserPlus, KeyRound, ShieldCheck } from 'lucide-react'

type Mode = 'login' | 'setup'

export default function AdminLogin() {
  const { settings, loading } = useSettings()
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [setupComplete, setSetupComplete] = useState(false)
  const [checkingSetup, setCheckingSetup] = useState(true)

  // Redirect to panel if already authenticated
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        navigate('/admin/panel')
        return
      }

      // Check if admin account already exists — hide setup link if so
      try {
        const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/setup-admin`
        const res = await fetch(apiUrl, {
          headers: { Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
        })
        const data = await res.json().catch(() => ({}))
        if (data.setupComplete) {
          setSetupComplete(true)
        }
      } catch {
        // If check fails, show the link as a fallback
      }
      setCheckingSetup(false)
    })()
  }, [navigate])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setError('Incorrect email or password.')
      setSubmitting(false)
      return
    }

    navigate('/admin/panel')
  }

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setInfo('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      setSubmitting(false)
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      setSubmitting(false)
      return
    }

    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/setup-admin`
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok || data.error) {
      setError(data.error || 'Failed to create admin account.')
      setSubmitting(false)
      return
    }

    // Now sign in with the new credentials
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setInfo('Admin account created. Please sign in with your new credentials.')
      setMode('login')
      setSubmitting(false)
      return
    }

    navigate('/admin/panel')
  }

  const primary = settings?.primary_color || '#8B6F47'

  if (loading || checkingSetup) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-stone-900">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-900 px-4">
      {/* Background Pattern */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px), radial-gradient(circle at 40% 80%, white 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Back to site */}
        <button
          onClick={() => navigate('/')}
          className="text-stone-400 hover:text-white text-sm flex items-center gap-1.5 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to website
        </button>

        <div className="bg-stone-800 rounded-2xl p-8 shadow-2xl border border-stone-700">
          {/* Logo */}
          <div className="text-center mb-8">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: `${primary}30` }}
            >
              {mode === 'login' ? (
                <Lock className="w-7 h-7" style={{ color: primary }} />
              ) : (
                <ShieldCheck className="w-7 h-7" style={{ color: primary }} />
              )}
            </div>
            <h1
              className="text-2xl font-bold text-white mb-1"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {mode === 'login' ? 'Admin Access' : 'Create Admin Account'}
            </h1>
            <p className="text-stone-400 text-sm">
              {settings?.site_name || '3A Furniture Workshop'}
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg p-3 mb-4 animate-fade-in">
              {error}
            </div>
          )}

          {info && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm rounded-lg p-3 mb-4 animate-fade-in">
              {info}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-400 mb-1.5 uppercase tracking-wide">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-lg bg-stone-900 border border-stone-700 text-white focus:outline-none focus:ring-2 text-sm transition-all"
                    style={{ '--tw-ring-color': primary } as React.CSSProperties}
                    placeholder="admin@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-400 mb-1.5 uppercase tracking-wide">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-11 py-3 rounded-lg bg-stone-900 border border-stone-700 text-white focus:outline-none focus:ring-2 text-sm transition-all"
                    style={{ '--tw-ring-color': primary } as React.CSSProperties}
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-lg text-white font-medium text-sm transition-all hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                style={{ backgroundColor: primary }}
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Unlock Admin Panel
                  </>
                )}
              </button>

              <div className="text-center pt-2">
                {!setupComplete && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('setup')
                      setError('')
                      setInfo('')
                      setPassword('')
                    }}
                    className="text-stone-400 hover:text-white text-sm flex items-center gap-1.5 mx-auto transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    First time? Create admin account
                  </button>
                )}
              </div>
            </form>
          ) : (
            <form onSubmit={handleSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-400 mb-1.5 uppercase tracking-wide">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-lg bg-stone-900 border border-stone-700 text-white focus:outline-none focus:ring-2 text-sm transition-all"
                    style={{ '--tw-ring-color': primary } as React.CSSProperties}
                    placeholder="admin@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-400 mb-1.5 uppercase tracking-wide">
                  Password (min 8 characters)
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-11 py-3 rounded-lg bg-stone-900 border border-stone-700 text-white focus:outline-none focus:ring-2 text-sm transition-all"
                    style={{ '--tw-ring-color': primary } as React.CSSProperties}
                    placeholder="Choose a strong password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-400 mb-1.5 uppercase tracking-wide">
                  Confirm Password
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-lg bg-stone-900 border border-stone-700 text-white focus:outline-none focus:ring-2 text-sm transition-all"
                    style={{ '--tw-ring-color': primary } as React.CSSProperties}
                    placeholder="Re-enter password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-lg text-white font-medium text-sm transition-all hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                style={{ backgroundColor: primary }}
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Create Admin Account
                  </>
                )}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login')
                    setError('')
                    setInfo('')
                    setConfirmPassword('')
                  }}
                  className="text-stone-400 hover:text-white text-sm flex items-center gap-1.5 mx-auto transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to login
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
