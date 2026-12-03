import { useState, useRef, useCallback } from 'react'
import { supabase } from './supabase'
import { Upload, Loader2, X, Box } from 'lucide-react'

interface ModelUploadProps {
  value: string
  onChange: (url: string) => void
  label?: string
  primaryColor?: string
}

const MODEL_EXTENSIONS = ['glb', 'gltf']

export default function ModelUpload({
  value,
  onChange,
  label = '3D Model',
  primaryColor = '#8B6F47',
}: ModelUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const uploadFile = useCallback(async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() || ''
    if (!MODEL_EXTENSIONS.includes(ext)) {
      setError('Please choose a .glb or .gltf file.')
      return
    }
    if (file.size > 50 * 1024 * 1024) {
      setError('Model file must be under 50MB.')
      return
    }
    setError('')
    setUploading(true)
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const filePath = `models/${fileName}`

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

  const fileName = value ? decodeURIComponent(value.split('/').pop() || '') : ''

  return (
    <div>
      <label className="block text-xs font-medium text-stone-500 mb-1">{label}</label>

      {error && (
        <p className="text-xs text-red-500 mb-2">{error}</p>
      )}

      {value ? (
        <div className="relative rounded-lg border border-stone-200 bg-stone-50 p-3 flex items-center gap-3 group">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${primaryColor}1a` }}
          >
            <Box className="w-4 h-4" style={{ color: primaryColor }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-stone-700 truncate">{fileName}</p>
            <p className="text-xs text-green-600">3D model ready - shows in details view</p>
          </div>
          <button
            onClick={() => onChange('')}
            className="bg-white/90 hover:bg-white rounded-full p-1.5 shadow-sm transition-all"
            aria-label="Remove model"
          >
            <X className="w-4 h-4 text-stone-700" />
          </button>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => fileInputRef.current?.click()}
          className="h-24 rounded-lg border-2 border-dashed cursor-pointer transition-all flex flex-col items-center justify-center gap-1.5 bg-stone-50"
          style={dragOver ? { borderColor: primaryColor } : { borderColor: '#d6d3d1' }}
        >
          {uploading ? (
            <Loader2 className="w-5 h-5 text-stone-400 animate-spin" />
          ) : (
            <>
              <Upload className="w-5 h-5 text-stone-400" />
              <p className="text-xs text-stone-500 text-center px-4">
                Drag &amp; drop a 3D model here, or <span className="font-medium" style={{ color: primaryColor }}>click to browse</span>
              </p>
              <p className="text-xs text-stone-400">GLB or GLTF - max 50MB</p>
            </>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  )
}
