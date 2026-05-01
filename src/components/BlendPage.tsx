import { useState } from 'react'
import { blendImages } from '../api/bria'
import ResultPanel from './ResultPanel'
import ImageInput from './ImageInput'

const EXAMPLES = [
  'Place the art on the shirt, keep the art exactly the same',
  'Apply the texture to the product surface naturally',
  'Blend the logo onto the mug, match the curvature',
]

export default function BlendPage() {
  const [imageUrl, setImageUrl] = useState('')
  const [overlayUrl, setOverlayUrl] = useState('')
  const [instruction, setInstruction] = useState('Place the art on the shirt, keep the art exactly the same')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    if (!imageUrl || !overlayUrl || !instruction) return
    setLoading(true); setError(''); setResult('')
    try {
      setResult(await blendImages(imageUrl, overlayUrl, instruction))
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="card">
        <div className="row">
          <ImageInput label="Base Image (e.g. t-shirt, mug, product)" value={imageUrl} onChange={setImageUrl} />
          <ImageInput label="Overlay (logo, artwork, texture)" value={overlayUrl} onChange={setOverlayUrl} />
        </div>

        <div className="form-group">
          <label className="form-label">Blend Instruction</label>
          <textarea value={instruction} onChange={e => setInstruction(e.target.value)}
            placeholder="Describe how to blend the overlay onto the base image…" rows={2} />
          <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            {EXAMPLES.map(ex => (
              <button key={ex} className="btn btn-ghost"
                style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20 }}
                onClick={() => setInstruction(ex)}>
                {ex.slice(0, 40)}…
              </button>
            ))}
          </div>
        </div>

        <button className="btn btn-primary" onClick={run}
          disabled={loading || !imageUrl || !overlayUrl || !instruction} style={{ minWidth: 140 }}>
          {loading
            ? <><div className="spinner" style={{ width: 14, height: 14 }} />Blending<span className="loading-dots" /></>
            : '⊕ Blend'
          }
        </button>
      </div>

      <ResultPanel loading={loading} error={error} resultUrl={result} />
    </div>
  )
}
