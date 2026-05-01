import { useState } from 'react'
import { removeBackground, replaceBackground, blurBackground, eraseForeground, cropForeground } from '../api/bria'
import ResultPanel from './ResultPanel'
import ImageInput from './ImageInput'

type Mode = 'remove' | 'replace' | 'blur' | 'erase_fg' | 'crop_fg'

const MODES: { id: Mode; icon: string; label: string; desc: string }[] = [
  { id: 'remove',   icon: '✂',  label: 'Remove',          desc: 'Transparent PNG' },
  { id: 'replace',  icon: '⬡',  label: 'Replace',         desc: 'AI-generated BG' },
  { id: 'blur',     icon: '◌',  label: 'Blur',            desc: 'Blur background' },
  { id: 'erase_fg', icon: '◻',  label: 'Erase Subject',   desc: 'Keep background' },
  { id: 'crop_fg',  icon: '⊡',  label: 'Crop Subject',    desc: 'Tight crop' },
]

export default function BackgroundPage() {
  const [mode, setMode] = useState<Mode>('remove')
  const [imageUrl, setImageUrl] = useState('')
  const [bgPrompt, setBgPrompt] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    if (!imageUrl) return
    setLoading(true); setError(''); setResult('')
    try {
      let url = ''
      if (mode === 'remove')   url = await removeBackground(imageUrl)
      if (mode === 'replace')  url = await replaceBackground(imageUrl, bgPrompt || 'beautiful natural background')
      if (mode === 'blur')     url = await blurBackground(imageUrl)
      if (mode === 'erase_fg') url = await eraseForeground(imageUrl)
      if (mode === 'crop_fg')  url = await cropForeground(imageUrl)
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
            {MODES.map(m => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                style={{
                  background: mode === m.id ? 'linear-gradient(135deg, rgba(124,92,252,.25), rgba(157,93,252,.15))' : 'var(--bg)',
                  border: `1px solid ${mode === m.id ? 'rgba(124,92,252,.5)' : 'var(--border2)'}`,
                  borderRadius: 10, padding: '12px 8px', cursor: 'pointer',
                  textAlign: 'center', transition: 'all .15s',
                  color: mode === m.id ? 'var(--accent3)' : 'var(--text2)',
                }}
              >
                <div style={{ fontSize: 20, marginBottom: 5 }}>{m.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{m.label}</div>
                <div style={{ fontSize: 10, opacity: .7, marginTop: 2 }}>{m.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <ImageInput label="Source Image" value={imageUrl} onChange={setImageUrl} />

        {mode === 'replace' && (
          <div className="form-group">
            <label className="form-label">Background Prompt</label>
            <input type="text" value={bgPrompt} onChange={e => setBgPrompt(e.target.value)}
              placeholder="sunset beach, golden hour… or leave blank for auto" />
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
