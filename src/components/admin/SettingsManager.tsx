import { useState, useEffect } from 'react'
import { useSettings } from '../../context/SettingsContext'
import { supabase } from '../../lib/supabase'
import type { SiteSettings } from '../../lib/types'
import { Save, Loader2, Check, Palette, Image as ImageIcon, Type, Mail, Lock, Eye, EyeOff, KeyRound, ShieldCheck, Circle, Square, Square as RoundedSquare, Video } from 'lucide-react'
import ImageUpload from '../../lib/ImageUpload'
import VideoUpload from '../../lib/VideoUpload'

interface SettingsManagerProps {
  onRefresh: () => Promise<void>
  saveFnRef?: React.MutableRefObject<(() => Promise<void>) | null>
}

type Section = 'content' | 'images' | 'videos' | 'colors' | 'contact' | 'security'

export default function SettingsManager({ onRefresh, saveFnRef }: SettingsManagerProps) {
  const { settings } = useSettings()
  const primary = settings?.primary_color || '#8B6F47'
  const [form, setForm] = useState<Partial<SiteSettings>>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (settings) {
      setForm(settings)
    }
  }, [settings])

  useEffect(() => {
    if (saveFnRef) {
      saveFnRef.current = handleSave
      return () => { saveFnRef.current = null }
    }
  })

  async function handleSave() {
    setSaving(true)
    const { error } = await supabase
      .from('site_settings')
      .update({
        site_name: form.site_name,
        logo_url: form.logo_url,
        tagline: form.tagline,
        hero_title: form.hero_title,
        hero_subtitle: form.hero_subtitle,
        hero_image_url: form.hero_image_url,
        about_title: form.about_title,
        about_text: form.about_text,
        about_image_url: form.about_image_url,
        contact_email: form.contact_email,
        primary_color: form.primary_color,
        secondary_color: form.secondary_color,
        accent_color: form.accent_color,
        footer_text: form.footer_text,
        instagram_url: form.instagram_url,
        facebook_url: form.facebook_url,
        whatsapp_url: form.whatsapp_url,
        logo_border_radius: form.logo_border_radius,
        favicon_url: form.favicon_url,
        hero_video_url: form.hero_video_url,
        services_video_url: form.services_video_url,
        about_video_url: form.about_video_url,
        stats_video_url: form.stats_video_url,
        testimonials_video_url: form.testimonials_video_url,
        quote_video_url: form.quote_video_url,
        contact_video_url: form.contact_video_url,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1)

    setSaving(false)
    if (!error) {
      setSaved(true)
      await onRefresh()
      setTimeout(() => setSaved(false), 3000)
    }
  }

  function update<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const sections: { id: Section; label: string; icon: typeof Type }[] = [
    { id: 'content', label: 'Text & Content', icon: Type },
    { id: 'images', label: 'Images', icon: ImageIcon },
    { id: 'videos', label: 'Section Videos', icon: Video },
    { id: 'colors', label: 'Colors', icon: Palette },
    { id: 'contact', label: 'Contact & Footer', icon: Mail },
    { id: 'security', label: 'Email & Password', icon: ShieldCheck },
  ]

  const [activeSection, setActiveSection] = useState<Section>('content')

  const inputClass = 'w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 text-sm'
  const ringStyle = { '--tw-ring-color': primary } as React.CSSProperties

  return (
    <div className="space-y-6">
      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeSection === section.id ? 'text-white' : 'bg-white text-stone-600 hover:bg-stone-50 border border-stone-200'
            }`}
            style={activeSection === section.id ? { backgroundColor: primary } : {}}
          >
            <section.icon className="w-4 h-4" />
            {section.label}
          </button>
        ))}
      </div>

      {/* Content Section */}
      {activeSection === 'content' && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-stone-100 space-y-4">
          <h3 className="font-semibold text-stone-800 mb-2">Site Text & Content</h3>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Site Name</label>
            <input
              type="text"
              value={form.site_name || ''}
              onChange={(e) => update('site_name', e.target.value)}
              className={inputClass}
              style={ringStyle}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Tagline</label>
            <input
              type="text"
              value={form.tagline || ''}
              onChange={(e) => update('tagline', e.target.value)}
              className={inputClass}
              style={ringStyle}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Hero Title</label>
            <input
              type="text"
              value={form.hero_title || ''}
              onChange={(e) => update('hero_title', e.target.value)}
              className={inputClass}
              style={ringStyle}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Hero Subtitle</label>
            <textarea
              value={form.hero_subtitle || ''}
              onChange={(e) => update('hero_subtitle', e.target.value)}
              rows={2}
              className={`${inputClass} resize-none`}
              style={ringStyle}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">About Section Title</label>
            <input
              type="text"
              value={form.about_title || ''}
              onChange={(e) => update('about_title', e.target.value)}
              className={inputClass}
              style={ringStyle}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">About Section Text</label>
            <textarea
              value={form.about_text || ''}
              onChange={(e) => update('about_text', e.target.value)}
              rows={4}
              className={`${inputClass} resize-none`}
              style={ringStyle}
            />
          </div>
        </div>
      )}

      {/* Images Section */}
      {activeSection === 'images' && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-stone-100 space-y-4">
          <h3 className="font-semibold text-stone-800 mb-2">Site Images</h3>
          <ImageUpload
            value={form.logo_url || ''}
            onChange={(url) => update('logo_url', url)}
            label="Logo (shown in navbar & footer)"
            primaryColor={primary}
            previewHeight="h-28"
            allowUrl={false}
          />

          {/* Logo Shape */}
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-2">Logo Shape</label>
            <div className="flex gap-2">
              {([
                { value: 'circle', label: 'Circle', icon: Circle },
                { value: 'rounded', label: 'Rounded', icon: RoundedSquare },
                { value: 'square', label: 'Square', icon: Square },
              ] as const).map((shape) => (
                <button
                  key={shape.value}
                  type="button"
                  onClick={() => update('logo_border_radius', shape.value)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                    (form.logo_border_radius || 'rounded') === shape.value
                      ? 'text-white border-transparent'
                      : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
                  }`}
                  style={(form.logo_border_radius || 'rounded') === shape.value ? { backgroundColor: primary } : {}}
                >
                  <shape.icon className="w-4 h-4" />
                  {shape.label}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-3">
              <p className="text-xs text-stone-400">Preview:</p>
              {form.logo_url ? (
                <img
                  src={form.logo_url}
                  alt="Logo preview"
                  className="h-10 w-10 object-contain"
                  style={{
                    borderRadius:
                      (form.logo_border_radius || 'rounded') === 'circle' ? '50%' :
                      (form.logo_border_radius || 'rounded') === 'square' ? '0' : '8px',
                  }}
                />
              ) : (
                <div
                  className="h-10 w-10 bg-stone-200 flex items-center justify-center text-stone-400 text-xs"
                  style={{
                    borderRadius:
                      (form.logo_border_radius || 'rounded') === 'circle' ? '50%' :
                      (form.logo_border_radius || 'rounded') === 'square' ? '0' : '8px',
                  }}
                >
                  Logo
                </div>
              )}
            </div>
          </div>

          <ImageUpload
            value={form.favicon_url || ''}
            onChange={(url) => update('favicon_url', url)}
            label="Favicon (browser tab icon)"
            primaryColor={primary}
            previewHeight="h-20"
            allowUrl={false}
          />
          <ImageUpload
            value={form.hero_image_url || ''}
            onChange={(url) => update('hero_image_url', url)}
            label="Hero Background Image (used when no hero video is set)"
            primaryColor={primary}
            previewHeight="h-32"
            allowUrl={false}
          />
          <ImageUpload
            value={form.about_image_url || ''}
            onChange={(url) => update('about_image_url', url)}
            label="About Section Image"
            primaryColor={primary}
            previewHeight="h-32"
            allowUrl={false}
          />
        </div>
      )}

      {/* Videos Section */}
      {activeSection === 'videos' && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-stone-100 space-y-4">
          <h3 className="font-semibold text-stone-800 mb-1">Section Background Videos</h3>
          <p className="text-sm text-stone-500">
            Upload a background video for each section of the homepage. Each video plays only when
            its section is on screen. If a section has no video, it falls back to its image or color.
          </p>
          <VideoUpload
            value={form.hero_video_url || ''}
            onChange={(url) => update('hero_video_url', url)}
            label="Hero Section Video"
            primaryColor={primary}
          />
          <VideoUpload
            value={form.services_video_url || ''}
            onChange={(url) => update('services_video_url', url)}
            label="Services Section Video"
            primaryColor={primary}
          />
          <VideoUpload
            value={form.about_video_url || ''}
            onChange={(url) => update('about_video_url', url)}
            label="About Section Video"
            primaryColor={primary}
          />
          <VideoUpload
            value={form.stats_video_url || ''}
            onChange={(url) => update('stats_video_url', url)}
            label="Stats Section Video"
            primaryColor={primary}
          />
          <VideoUpload
            value={form.testimonials_video_url || ''}
            onChange={(url) => update('testimonials_video_url', url)}
            label="Testimonials Section Video"
            primaryColor={primary}
          />
          <VideoUpload
            value={form.quote_video_url || ''}
            onChange={(url) => update('quote_video_url', url)}
            label="Quote Section Video"
            primaryColor={primary}
          />
          <VideoUpload
            value={form.contact_video_url || ''}
            onChange={(url) => update('contact_video_url', url)}
            label="Contact Section Video"
            primaryColor={primary}
          />
        </div>
      )}

      {/* Colors Section */}
      {activeSection === 'colors' && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-stone-100 space-y-4">
          <h3 className="font-semibold text-stone-800 mb-2">Color Scheme</h3>
          <p className="text-sm text-stone-500">Customize the colors used throughout your website.</p>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-500 mb-2">Primary Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.primary_color || '#8B6F47'}
                  onChange={(e) => update('primary_color', e.target.value)}
                  className="w-12 h-12 rounded-lg border border-stone-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={form.primary_color || ''}
                  onChange={(e) => update('primary_color', e.target.value)}
                  className={`${inputClass} font-mono`}
                  style={ringStyle}
                />
              </div>
              <p className="text-xs text-stone-400 mt-1">Buttons, links, accents</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-500 mb-2">Secondary Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.secondary_color || '#3E2C1C'}
                  onChange={(e) => update('secondary_color', e.target.value)}
                  className="w-12 h-12 rounded-lg border border-stone-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={form.secondary_color || ''}
                  onChange={(e) => update('secondary_color', e.target.value)}
                  className={`${inputClass} font-mono`}
                  style={ringStyle}
                />
              </div>
              <p className="text-xs text-stone-400 mt-1">Footer, headings</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-500 mb-2">Accent Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.accent_color || '#C4A062'}
                  onChange={(e) => update('accent_color', e.target.value)}
                  className="w-12 h-12 rounded-lg border border-stone-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={form.accent_color || ''}
                  onChange={(e) => update('accent_color', e.target.value)}
                  className={`${inputClass} font-mono`}
                  style={ringStyle}
                />
              </div>
              <p className="text-xs text-stone-400 mt-1">Highlights, badges</p>
            </div>
          </div>

          {/* Preview */}
          <div className="mt-4 p-4 rounded-lg" style={{ backgroundColor: `${form.primary_color}10` }}>
            <p className="text-xs text-stone-400 mb-2">Preview:</p>
            <div className="flex items-center gap-3">
              <button
                className="px-4 py-2 rounded-lg text-white text-sm font-medium"
                style={{ backgroundColor: form.primary_color }}
              >
                Primary Button
              </button>
              <span className="text-sm font-medium" style={{ color: form.primary_color }}>
                Link text
              </span>
              <div className="px-3 py-1 rounded-full text-xs text-white" style={{ backgroundColor: form.secondary_color }}>
                Secondary
              </div>
              <div className="px-3 py-1 rounded-full text-xs text-white" style={{ backgroundColor: form.accent_color }}>
                Accent
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contact & Footer Section */}
      {activeSection === 'contact' && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-stone-100 space-y-4">
          <h3 className="font-semibold text-stone-800 mb-2">Contact, Social & Footer</h3>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">
              Contact Email (where messages get sent)
            </label>
            <input
              type="email"
              value={form.contact_email || ''}
              onChange={(e) => update('contact_email', e.target.value)}
              className={inputClass}
              style={ringStyle}
            />
            <p className="text-xs text-stone-400 mt-1">
              Booking enquiries and contact form messages will be associated with this email.
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Instagram URL</label>
            <input
              type="url"
              value={form.instagram_url || ''}
              onChange={(e) => update('instagram_url', e.target.value)}
              placeholder="https://instagram.com/..."
              className={inputClass}
              style={ringStyle}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Facebook URL</label>
            <input
              type="url"
              value={form.facebook_url || ''}
              onChange={(e) => update('facebook_url', e.target.value)}
              placeholder="https://facebook.com/..."
              className={inputClass}
              style={ringStyle}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">WhatsApp URL</label>
            <input
              type="url"
              value={form.whatsapp_url || ''}
              onChange={(e) => update('whatsapp_url', e.target.value)}
              placeholder="https://wa.me/..."
              className={inputClass}
              style={ringStyle}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Footer Text</label>
            <input
              type="text"
              value={form.footer_text || ''}
              onChange={(e) => update('footer_text', e.target.value)}
              className={inputClass}
              style={ringStyle}
            />
          </div>
        </div>
      )}

      {/* Security Section */}
      {activeSection === 'security' && (
        <PasswordChangeSection primary={primary} />
      )}

      {/* Save Button */}
      <div className="sticky bottom-4 flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 rounded-lg text-white font-medium text-sm shadow-lg transition-all hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: primary }}
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : saved ? (
            <>
              <Check className="w-4 h-4" />
              Saved!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save All Changes
            </>
          )}
        </button>
      </div>
    </div>
  )
}

function PasswordChangeSection({ primary }: { primary: string }) {
  const [currentEmail, setCurrentEmail] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [confirmNewEmail, setConfirmNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const [changing, setChanging] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setCurrentEmail(data.user.email)
    })
  }, [])

  async function handleUpdateEmail(e: React.FormEvent) {
    e.preventDefault()
    setChanging(true)
    setError('')
    setMessage('')

    if (newEmail !== confirmNewEmail) {
      setError('Email addresses do not match.')
      setChanging(false)
      return
    }

    const { error: updateError } = await supabase.auth.updateUser({ email: newEmail })

    setChanging(false)

    if (updateError) {
      setError(updateError.message || 'Failed to change email.')
      return
    }

    setMessage('Email changed successfully.')
    setNewEmail('')
    setConfirmNewEmail('')
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    setChanging(true)
    setError('')
    setMessage('')

    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match.')
      setChanging(false)
      return
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.')
      setChanging(false)
      return
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    })

    setChanging(false)

    if (updateError) {
      setError(updateError.message || 'Failed to change password.')
      return
    }

    setMessage('Password changed successfully. Use your new password next time you sign in.')
    setNewPassword('')
    setConfirmNewPassword('')
  }

  const inputClass = 'w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-2 text-sm'
  const ringStyle = { '--tw-ring-color': primary } as React.CSSProperties

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-stone-100 space-y-8">
      <div className="space-y-4">
        <h3 className="font-semibold text-stone-800">Admin Email</h3>
        <p className="text-sm text-stone-500">
          Current email: <span className="font-medium text-stone-700">{currentEmail || 'Loading…'}</span>
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3">
            {error}
          </div>
        )}

        {message && (
          <div className="bg-green-50 border border-green-200 text-green-600 text-sm rounded-lg p-3">
            {message}
          </div>
        )}

        <form onSubmit={handleUpdateEmail} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">New Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className={`${inputClass} pl-9`}
                style={ringStyle}
                placeholder="Enter new email"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Confirm New Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="email"
                required
                value={confirmNewEmail}
                onChange={(e) => setConfirmNewEmail(e.target.value)}
                className={`${inputClass} pl-9`}
                style={ringStyle}
                placeholder="Re-enter new email"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={changing}
            className="flex items-center gap-2 px-6 py-3 rounded-lg text-white font-medium text-sm transition-all hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: primary }}
          >
            {changing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Mail className="w-4 h-4" />
                Change Email
              </>
            )}
          </button>
        </form>
      </div>

      <div className="border-t border-stone-100 pt-6 space-y-4">
        <h3 className="font-semibold text-stone-800">Change Admin Password</h3>
        <p className="text-sm text-stone-500">
          Use a strong password of at least 8 characters.
        </p>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={`${inputClass} pl-9 pr-9`}
                style={ringStyle}
                placeholder="Enter new password"
              />
              <button
                type="button"
                onClick={() => setShowPasswords(!showPasswords)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Confirm New Password</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className={`${inputClass} pl-9 pr-9`}
                style={ringStyle}
                placeholder="Re-enter new password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={changing}
            className="flex items-center gap-2 px-6 py-3 rounded-lg text-white font-medium text-sm transition-all hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: primary }}
          >
            {changing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                Change Password
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
