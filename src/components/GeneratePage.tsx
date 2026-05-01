import { useState } from 'react'
import { generateImage } from '../api/bria'

const ASPECT_RATIOS = ['1:1', '16:9', '4:3', '9:16', '3:4']
const RESOLUTIONS = [
  { id: '1MP', label: '1MP', desc: 'Fast' },
  { id: '4MP', label: '4MP', desc: 'Detailed' },
]

const EXAMPLE_PROMPTS = [
  'Professional product photo of a perfume bottle on marble, soft studio lighting',
  'Abstract tech background, blue and purple gradient, modern corporate style',
  'Cozy coffee shop interior, warm lighting, bokeh background, lifestyle photo',
  'Minimalist e-commerce product shot, white background, sharp focus',
]

export default function GeneratePage() {
  const [prompt, setPrompt] = useState('')
  const [negPrompt, setNegPrompt] = useState('')
  const [ratio, setRatio] = useState('1:1')
  const [resolution, setResolution] = useState('1MP')
  const [numResults, setNumResults] = useState(1)
  const [results, setResults] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    if (!prompt.trim()) return
    setLoading(true); setError(''); setResults([])
    try {
      const urls = await Promise.all(
        Array.from({ length: numResults }, () =>
          generateImage({ prompt, aspect_ratio: ratio, resolution, negative_prompt: negPrompt || undefined })
        )
      )
      setResults(urls)
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="card">
        <div className="form-group">
          <label className="form-label">Prompt</label>
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Describe the image you want to create…"
            rows={3}
            onKeyDown={e => { if (e.key === 'Enter' && e.metaKey) run() }}
          />
          <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            {EXAMPLE_PROMPTS.map(p => (
              <button
                key={p}
                className="btn btn-ghost"
                style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20 }}
                onClick={() => setPrompt(p)}
              >
                {p.slice(0, 36)}…
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Negative Prompt <span style={{ color: 'var(--text3)', fontWeight: 400, textTransform: 'none' }}>(optional)</span></label>
          <input
            type="text"
            value={negPrompt}
            onChange={e => setNegPrompt(e.target.value)}
            placeholder="blurry, low quality, watermark, text, distorted…"
          />
        </div>

        <div className="row">
          <div className="form-group">
            <label className="form-label">Aspect Ratio</label>
            <div className="tag-grid">
              {ASPECT_RATIOS.map(r => (
                <span key={r} className={`tag ${ratio === r ? 'selected' : ''}`} onClick={() => setRatio(r)}>{r}</span>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Resolution</label>
            <div className="tag-grid">
              {RESOLUTIONS.map(r => (
                <span key={r.id} className={`tag ${resolution === r.id ? 'selected' : ''}`} onClick={() => setResolution(r.id)}>
                  {r.label} <span style={{ opacity: .6, fontSize: 10 }}>{r.desc}</span>
                </span>
              ))}
            </div>
          </div>
          <div className="form-group" style={{ maxWidth: 90 }}>
            <label className="form-label">Count</label>
            <select value={numResults} onChange={e => setNumResults(+e.target.value)}>
              {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} image{n > 1 ? 's' : ''}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="btn btn-primary" onClick={run} disabled={loading || !prompt.trim()} style={{ minWidth: 140 }}>
            {loading
              ? <><div className="spinner" style={{ width: 14, height: 14 }} />Generating<span className="loading-dots" /></>
              : <>✦ Generate</>
            }
          </button>
          <span style={{ fontSize: 11, color: 'var(--text3)' }}>⌘ + Enter</span>
        </div>
      </div>

      {error && (
        <div className="error-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}>
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {error}
        </div>
      )}

      {results.length > 0 && (
        <div className="card">
          <div className="card-title">Generated {results.length > 1 ? `${results.length} Images` : 'Image'}</div>
          <div className="result-grid">
            {results.map((url, i) => (
              <div key={i} className="result-item">
                <div className="img-frame">
                  <img src={url} alt={`result ${i + 1}`} />
                </div>
                <div className="result-actions">
                  <a className="btn btn-primary" href={url} download={`bria-${i + 1}.png`} style={{ flex: 1, justifyContent: 'center' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    Save
                  </a>
                  <a className="btn btn-secondary" href={url} target="_blank" rel="noreferrer">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
