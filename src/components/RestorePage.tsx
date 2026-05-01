import { useState } from 'react'
import { restoreImage, colorizeImage, sketchToImage } from '../api/bria'
import ResultPanel from './ResultPanel'
import ImageInput from './ImageInput'

type Mode = 'restore' | 'colorize' | 'sketch'

const MODES: { id: Mode; icon: string; label: string; desc: string }[] = [
  { id: 'restore',  icon: '🔧', label: 'Restore',        desc: 'Fix old/damaged photos' },
  { id: 'colorize', icon: '🎨', label: 'Colorize',       desc: 'Add or change colors' },
  { id: 'sketch',   icon: '✏️', label: 'Sketch → Photo', desc: 'Drawing to realistic photo' },
]

const COLOR_OPTIONS = [
  { id: 'contemporary color', label: 'Contemporary' },
  { id: 'vivid color',        label: 'Vivid' },
  { id: 'black and white colors', label: 'B&W' },
  { id: 'sepia vintage',      label: 'Sepia' },
]

export default function RestorePage() {
  const [mode, setMode] = useState<Mode>('restore')
  const [imageUrl, setImageUrl] = useState('')
  const [color, setColor] = useState('contemporary color')
  const [sketchPrompt, setSketchPrompt] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    if (!imageUrl) return
    setLoading(true); setError(''); setResult('')
    try {
      let url = ''
      if (mode === 'restore')  url = await restoreImage(imageUrl)
      if (mode === 'colorize') url = await colorizeImage(imageUrl, color)
      if (mode === 'sketch')   url = await sketchToImage(imageUrl, sketchPrompt || undefined)
      setResult(url)
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  const current = MODES.find(m => m.id === mode)!

  return (
    <div>
      <div className="card">
        <div className="form-group">
          <label className="form-label">Operation</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {MODES.map(m => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                style={{
                  background: mode === m.id ? 'linear-gradient(135deg, rgba(124,92,252,.25), rgba(157,93,252,.15))' : 'var(--bg)',
                  border: `1px solid ${mode === m.id ? 'rgba(124,92,252,.5)' : 'var(--border2)'}`,
                  borderRadius: 10, padding: '14px 8px', cursor: 'pointer',
                  textAlign: 'center', transition: 'all .15s',
                  color: mode === m.id ? 'var(--accent3)' : 'var(--text2)',
                }}
              >
                <div style={{ fontSize: 22, marginBottom: 6 }}>{m.icon}</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{m.label}</div>
                <div style={{ fontSize: 11, opacity: .6, marginTop: 3 }}>{m.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <ImageInput label="Source Image" value={imageUrl} onChange={setImageUrl} />

        {mode === 'colorize' && (
          <div className="form-group">
            <label className="form-label">Color Style</label>
            <div className="tag-grid">
              {COLOR_OPTIONS.map(c => (
                <span key={c.id} className={`tag ${color === c.id ? 'selected' : ''}`} onClick={() => setColor(c.id)}>
                  {c.label}
                </span>
              ))}
            </div>
          </div>
        )}

        {mode === 'sketch' && (
          <div className="form-group">
            <label className="form-label">Prompt <span style={{ color: 'var(--text3)', fontWeight: 400, textTransform: 'none' }}>(optional)</span></label>
            <input type="text" value={sketchPrompt} onChange={e => setSketchPrompt(e.target.value)}
              placeholder="Describe the sketch to guide generation…" />
          </div>
        )}

        <button className="btn btn-primary" onClick={run} disabled={loading || !imageUrl} style={{ minWidth: 140 }}>
          {loading
            ? <><div className="spinner" style={{ width: 14, height: 14 }} />{current.label}<span className="loading-dots" /></>
            : <>{current.icon} {current.label}</>
          }
        </button>
      </div>

      <ResultPanel loading={loading} error={error} resultUrl={result}
        originalUrl={imageUrl.startsWith('http') ? imageUrl : undefined} />
    </div>
  )
}
