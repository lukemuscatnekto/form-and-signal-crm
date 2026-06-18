import { useState } from 'react'
import { Upload } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileUploadProps {
  onFile: (file: File) => void
  accept?: string
  label?: string
  className?: string
}

export function FileUpload({ onFile, accept, label, className }: FileUploadProps) {
  const [dragging, setDragging] = useState(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) onFile(file)
  }

  return (
    <div className={className}>
      {label && <label className="label-sm block mb-1.5">{label}</label>}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'border-2 border-dashed rounded-[var(--radius-md)] p-8 text-center transition-colors',
          dragging ? 'border-accent bg-accent/5' : 'border-border hover:border-border-strong'
        )}
      >
        <Upload className="h-8 w-8 text-ink-soft mx-auto mb-3" />
        <p className="text-sm text-ink-muted mb-2">Drag & drop or click to upload</p>
        <input
          type="file"
          accept={accept}
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
          className="text-xs text-accent cursor-pointer"
        />
      </div>
    </div>
  )
}
