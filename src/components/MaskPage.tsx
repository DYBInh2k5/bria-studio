import { useState } from 'react'
import { genFill, eraseWithMask } from '../api/bria'
import ResultPanel from './ResultPanel'
import ImageInput from './ImageInput'

type Mode = 'genfill' | 'erase'

export default function MaskPage() {
  const [mode, setMode] = useState<Mode>('genfill')
  const [imageUrl, setImageUrl] = useState('')
  const [maskUrl, setMaskUrl] = useState('')
  const [prompt, setPrompt] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    if (!imageUrl || !maskUrl) return
    setLoading(true); setError(''); setResult('')
    try {
      const url = mode === 'genfill'
        ? await genFill(imageUrl, maskUrl, prompt)
        : await eraseWithMask(imageUrl, maskUrl)
      setResult(url)
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  const canRun = imageUrl && maskUrl && (mode === 'genfill' ? prompt : true)

  return (
    <div>
      <div className="info-box">
        <strong>Mask format:</strong> White pixels = area to edit · Black pixels = area to keep. Must be same dimensions as source image.
      </div>

      <div className="card">
        <div className="form-group">
          <label className="form-label">Operation</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[
              { id: 'genfill' as Mode, icon: '🖌', label: 'Gen Fill', desc: 'Generate content in masked area (inpaint)' },
              { id: 'erase'   as Mode, icon: '⌫',  label: 'Erase',    desc: 'Remove content in masked area' },
            ].map(m => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                style={{
                  background: mode === m.id ? 'linear-gradient(135deg, rgba(124,92,252,.25), rgba(157,93,252,.15))' : 'var(--bg)',
                  border: `1px solid ${mode === m.id ? 'rgba(124,92,252,.5)' : 'var(--border2)'}`,
                  borderRadius: 10, padding: '14px', cursor: 'pointer',
                  textAlign: 'left', transition: 'all .15s',
                  color: mode === m.id ? 'var(--accent3)' : 'var(--text2)',
                  display: 'flex', alignItems: 'center', gap: 12,
                }}
              >
                <span style={{ fontSize: 22 }}>{m.icon}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{m.label}</div>
                  <div style={{ fontSize: 11, opacity: .6, marginTop: 2 }}>{m.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="row">
          <ImageInput label="Source Image" value={imageUrl} onChange={setImageUrl} />
          <ImageInput label="Mask Image" value={maskUrl} onChange={setMaskUrl} placeholder="White = edit area" />
        </div>

        {mode === 'genfill' && (
          <div className="form-group">
            <label className="form-label">What to Generate</label>
            <input type="text" value={prompt} onChange={e => setPrompt(e.target.value)}
              placeholder="a red sports car, wooden table, flowers in a vase…" />
          </div>
        )}

        <button className="btn btn-primary" onClick={run} disabled={loading || !canRun} style={{ minWidth: 140 }}>
          {loading
            ? <><div className="spinner" style={{ width: 14, height: 14 }} />{mode === 'genfill' ? 'Filling' : 'Erasing'}<span className="loading-dots" /></>
            : mode === 'genfill' ? '🖌 Fill' : '⌫ Erase'
          }
        </button>
      </div>

      <ResultPanel loading={loading} error={error} resultUrl={result}
        originalUrl={imageUrl.startsWith('http') ? imageUrl : undefined} />
    </div>
  )
}
