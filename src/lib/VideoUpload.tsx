import { useState, useRef, useCallback } from 'react'
import { supabase } from './supabase'
import { Upload, Loader2, X, Video } from 'lucide-react'

interface VideoUploadProps {
  value: string
  onChange: (url: string) => void
  label?: string
  primaryColor?: string
}

export default function VideoUpload({
  value,
  onChange,
  label = 'Video',
  primaryColor = '#8B6F47',
}: VideoUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const uploadFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('video/')) {
      setError('Please select a video file.')
      return
    }
    if (file.size > 50 * 1024 * 1024) {
      setError('Video must be under 50MB.')
      return
    }
    setError('')
    setUploading(true)
    const ext = file.name.split('.').pop()?.toLowerCase() || 'mp4'
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const filePath = `uploads/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('work-images')
      .upload(filePath, file, { cacheControl: '3600', upsert: false })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      setError('Upload failed. Please try again.')
      setUploading(false)
      return
    }

    const { data: urlData } = supabase.storage
      .from('work-images')
      .getPublicUrl(filePath)

    onChange(urlData.publicUrl)
    setUploading(false)
  }, [onChange])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) uploadFile(file)
  }, [uploadFile])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) uploadFile(file)
  }, [uploadFile])

  return (
    <div>
      <label className="block text-xs font-medium text-stone-500 mb-1">{label}</label>

      {error && (
        <p className="text-xs text-red-500 mb-2">{error}</p>
      )}

      {value ? (
        <div className="relative rounded-lg overflow-hidden bg-stone-900 group">
          <video
            src={value}
            className="w-full h-32 object-cover"
            muted
            playsInline
          />
          <button
            onClick={() => onChange('')}
            className="absolute top-2 right-2 bg-white/90 hover:bg-white rounded-full p-1.5 shadow-md transition-all opacity-0 group-hover:opacity-100"
          >
            <X className="w-4 h-4 text-stone-700" />
          </button>
          <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
            <Video className="w-3 h-3" />
            Video set
          </div>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => fileInputRef.current?.click()}
          className="h-32 rounded-lg border-2 border-dashed cursor-pointer transition-all flex flex-col items-center justify-center gap-2 bg-stone-50"
          style={dragOver ? { borderColor: primaryColor } : { borderColor: '#d6d3d1' }}
        >
          {uploading ? (
            <Loader2 className="w-6 h-6 text-stone-400 animate-spin" />
          ) : (
            <>
              <Upload className="w-6 h-6 text-stone-400" />
              <p className="text-xs text-stone-500 text-center px-4">
                Drag &amp; drop a video here, or <span className="font-medium" style={{ color: primaryColor }}>click to browse</span>
              </p>
              <p className="text-xs text-stone-400">MP4, WebM — max 50MB</p>
            </>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  )
}
