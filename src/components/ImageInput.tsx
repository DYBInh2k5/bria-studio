import { useRef } from 'react'

interface Props {
  label?: string
  value: string
  onChange: (url: string) => void
  placeholder?: string
}

export default function ImageInput({ label, value, onChange, placeholder }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => onChange(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => onChange(reader.result as string)
    reader.readAsDataURL(file)
  }

  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          type="url"
          value={value.startsWith('data:') ? '' : value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder || 'https://example.com/image.jpg'}
        />
        <button
          className="btn btn-secondary"
          style={{ flexShrink: 0 }}
          onClick={() => fileRef.current?.click()}
          type="button"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          Upload
        </button>
      </div>
      <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />

      {value && (
        <div
          style={{ marginTop: 10, position: 'relative', display: 'inline-block' }}
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
        >
          <div className="img-frame" style={{ display: 'inline-block' }}>
            <img
              src={value}
              alt="preview"
              style={{ maxHeight: 140, maxWidth: '100%', display: 'block' }}
            />
          </div>
          <button
            onClick={() => onChange('')}
            style={{
              position: 'absolute', top: 6, right: 6,
              background: 'rgba(0,0,0,.7)', border: 'none', borderRadius: '50%',
              width: 22, height: 22, cursor: 'pointer', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, lineHeight: 1,
            }}
            title="Remove"
          >✕</button>
        </div>
      )}
    </div>
  )
}
