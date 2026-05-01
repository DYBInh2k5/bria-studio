import { useState } from 'react'
import { restyleImage, relightImage, reseasonImage, expandImage, enhanceImage, upscaleImage } from '../api/bria'
import ResultPanel from './ResultPanel'
import ImageInput from './ImageInput'

type Mode = 'restyle' | 'relight' | 'reseason' | 'expand' | 'enhance' | 'upscale'

const MODES: { id: Mode; icon: string; label: string }[] = [
  { id: 'restyle',  icon: '🎨', label: 'Restyle' },
  { id: 'relight',  icon: '💡', label: 'Relight' },
  { id: 'reseason', icon: '🍂', label: 'Reseason' },
  { id: 'expand',   icon: '↔',  label: 'Expand' },
  { id: 'enhance',  icon: '✨', label: 'Enhance' },
  { id: 'upscale',  icon: '🔍', label: 'Upscale' },
]

const STYLES = ['render_3d','cubism','oil_painting','anime','cartoon','coloring_book','retro_ad','pop_art_halftone','vector_art','story_board','art_nouveau','cross_etching','wood_cut']
const LIGHT_TYPES = ['midday','blue hour light','low-angle sunlight','sunrise light','spotlight on subject','overcast light','soft overcast daylight lighting','cloud-filtered lighting','fog-diffused lighting','side lighting','moonlight lighting','starlight nighttime','soft bokeh lighting','harsh studio lighting']
const LIGHT_DIRS = ['front','side','bottom','top-down']
const SEASONS = [
  { id: 'spring', icon: '🌸' }, { id: 'summer', icon: '☀️' },
  { id: 'autumn', icon: '🍂' }, { id: 'winter', icon: '❄️' },
]
const RATIOS = ['1:1','16:9','4:3','9:16','3:4']

export default function TransformPage() {
  const [mode, setMode] = useState<Mode>('restyle')
  const [imageUrl, setImageUrl] = useState('')
  const [style, setStyle] = useState('oil_painting')
  const [lightType, setLightType] = useState('sunrise light')
  const [lightDir, setLightDir] = useState('front')
  const [season, setSeason] = useState('winter')
  const [ratio, setRatio] = useState('16:9')
  const [expandPrompt, setExpandPrompt] = useState('')
  const [scale, setScale] = useState<2|4>(2)
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    if (!imageUrl) return
    setLoading(true); setError(''); setResult('')
    try {
      let url = ''
      if (mode === 'restyle')  url = await restyleImage(imageUrl, style)
      if (mode === 'relight')  url = await relightImage(imageUrl, lightType, lightDir)
      if (mode === 'reseason') url = await reseasonImage(imageUrl, season)
      if (mode === 'expand')   url = await expandImage(imageUrl, ratio, expandPrompt || undefined)
      if (mode === 'enhance')  url = await enhanceImage(imageUrl)
      if (mode === 'upscale')  url = await upscaleImage(imageUrl, scale)
      setResult(url)
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  const current = MODES.find(m => m.id === mode)!

  return (
    <div>
      <div className="card">
        <div className="form-group">
          <label className="form-label">Transform Type</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
            {MODES.map(m => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                style={{
                  background: mode === m.id ? 'linear-gradient(135deg, rgba(124,92,252,.25), rgba(157,93,252,.15))' : 'var(--bg)',
                  border: `1px solid ${mode === m.id ? 'rgba(124,92,252,.5)' : 'var(--border2)'}`,
                  borderRadius: 10, padding: '12px 6px', cursor: 'pointer',
                  textAlign: 'center', transition: 'all .15s',
                  color: mode === m.id ? 'var(--accent3)' : 'var(--text2)',
                }}
              >
                <div style={{ fontSize: 18, marginBottom: 4 }}>{m.icon}</div>
                <div style={{ fontSize: 11, fontWeight: 600 }}>{m.label}</div>
              </button>
            ))}
          </div>
        </div>

        <ImageInput label="Source Image" value={imageUrl} onChange={setImageUrl} />

        {mode === 'restyle' && (
          <div className="form-group">
            <label className="form-label">Style</label>
            <div className="tag-grid">
              {STYLES.map(s => (
                <span key={s} className={`tag ${style === s ? 'selected' : ''}`} onClick={() => setStyle(s)}>
                  {s.replace(/_/g, ' ')}
                </span>
              ))}
            </div>
          </div>
        )}

        {mode === 'relight' && (
          <>
            <div className="form-group">
              <label className="form-label">Light Type</label>
              <div className="tag-grid">
                {LIGHT_TYPES.map(l => (
                  <span key={l} className={`tag ${lightType === l ? 'selected' : ''}`} onClick={() => setLightType(l)}>{l}</span>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Direction</label>
              <div className="tag-grid">
                {LIGHT_DIRS.map(d => (
                  <span key={d} className={`tag ${lightDir === d ? 'selected' : ''}`} onClick={() => setLightDir(d)}>{d}</span>
                ))}
              </div>
            </div>
          </>
        )}

        {mode === 'reseason' && (
          <div className="form-group">
            <label className="form-label">Season</label>
            <div className="tag-grid">
              {SEASONS.map(s => (
                <span key={s.id} className={`tag ${season === s.id ? 'selected' : ''}`} onClick={() => setSeason(s.id)}>
                  {s.icon} {s.id}
                </span>
              ))}
            </div>
          </div>
        )}

        {mode === 'expand' && (
          <>
            <div className="form-group">
              <label className="form-label">Target Aspect Ratio</label>
              <div className="tag-grid">
                {RATIOS.map(r => (
                  <span key={r} className={`tag ${ratio === r ? 'selected' : ''}`} onClick={() => setRatio(r)}>{r}</span>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Prompt <span style={{ color: 'var(--text3)', fontWeight: 400, textTransform: 'none' }}>(optional)</span></label>
              <input type="text" value={expandPrompt} onChange={e => setExpandPrompt(e.target.value)}
                placeholder="Describe what to generate in the expanded area…" />
            </div>
          </>
        )}

        {mode === 'upscale' && (
          <div className="form-group">
            <label className="form-label">Scale Factor</label>
            <div className="tag-grid">
              {([2, 4] as const).map(s => (
                <span key={s} className={`tag ${scale === s ? 'selected' : ''}`} onClick={() => setScale(s)}>{s}× upscale</span>
              ))}
            </div>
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
