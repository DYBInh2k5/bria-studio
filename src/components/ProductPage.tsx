import { useState } from 'react'
import { lifestyleShot, productIntegrate } from '../api/bria'
import ResultPanel from './ResultPanel'
import ImageInput from './ImageInput'

type Mode = 'lifestyle' | 'integrate'

const SCENE_PROMPTS = [
  'Modern kitchen countertop, marble surface, natural lighting',
  'Luxury bathroom shelf, soft warm light, minimalist',
  'Outdoor garden table, golden hour, bokeh background',
  'Office desk, clean white background, professional',
]

export default function ProductPage() {
  const [mode, setMode] = useState<Mode>('lifestyle')
  const [productUrl, setProductUrl] = useState('')
  const [sceneUrl, setSceneUrl] = useState('')
  const [prompt, setPrompt] = useState('')
  const [coords, setCoords] = useState({ x: 100, y: 100, width: 300, height: 300 })
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    if (!productUrl) return
    setLoading(true); setError(''); setResult('')
    try {
      let url = ''
      if (mode === 'lifestyle') {
        let base64 = productUrl
        if (productUrl.startsWith('http')) {
          const res = await fetch(productUrl)
          const blob = await res.blob()
          base64 = await new Promise<string>(resolve => {
            const reader = new FileReader()
            reader.onload = () => resolve((reader.result as string).split(',')[1])
            reader.readAsDataURL(blob)
          })
        } else if (productUrl.startsWith('data:')) {
          base64 = productUrl.split(',')[1]
        }
        url = await lifestyleShot(base64, prompt || 'modern kitchen countertop, natural lighting')
      } else {
        url = await productIntegrate(sceneUrl, productUrl, coords)
      }
      setResult(url)
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="card">
        <div className="form-group">
          <label className="form-label">Mode</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[
              { id: 'lifestyle' as Mode, icon: '🏠', label: 'Lifestyle Shot', desc: 'Place product in a scene described by text' },
              { id: 'integrate' as Mode, icon: '🎯', label: 'Product Integrate', desc: 'Embed product into an existing scene at exact coordinates' },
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
                <span style={{ fontSize: 24 }}>{m.icon}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{m.label}</div>
                  <div style={{ fontSize: 11, opacity: .6, marginTop: 2 }}>{m.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <ImageInput label="Product Image" value={productUrl} onChange={setProductUrl} />

        {mode === 'lifestyle' && (
          <div className="form-group">
            <label className="form-label">Scene Prompt</label>
            <input type="text" value={prompt} onChange={e => setPrompt(e.target.value)}
              placeholder="Describe the scene…" />
            <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              {SCENE_PROMPTS.map(p => (
                <button key={p} className="btn btn-ghost"
                  style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20 }}
                  onClick={() => setPrompt(p)}>
                  {p.slice(0, 32)}…
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === 'integrate' && (
          <>
            <ImageInput label="Scene Image" value={sceneUrl} onChange={setSceneUrl} />
            <div className="form-group">
              <label className="form-label">Placement (pixels)</label>
              <div className="row">
                {(['x', 'y', 'width', 'height'] as const).map(k => (
                  <div key={k} className="form-group">
                    <label className="form-label">{k}</label>
                    <input type="number" value={coords[k]}
                      onChange={e => setCoords(c => ({ ...c, [k]: +e.target.value }))} />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <button className="btn btn-primary" onClick={run}
          disabled={loading || !productUrl || (mode === 'integrate' && !sceneUrl)}
          style={{ minWidth: 140 }}>
          {loading
            ? <><div className="spinner" style={{ width: 14, height: 14 }} />Generating<span className="loading-dots" /></>
            : '📸 Generate Shot'
          }
        </button>
      </div>

      <ResultPanel loading={loading} error={error} resultUrl={result}
        originalUrl={productUrl.startsWith('http') ? productUrl : undefined} />
    </div>
  )
}
