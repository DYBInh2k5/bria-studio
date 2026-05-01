import { useState } from 'react'
import { editImage, addObject, replaceObject, eraseObject } from '../api/bria'
import ResultPanel from './ResultPanel'
import ImageInput from './ImageInput'

type Mode = 'edit' | 'add' | 'replace' | 'erase'

const MODES: { id: Mode; icon: string; label: string; desc: string; placeholder: string }[] = [
  { id: 'edit',    icon: '✎', label: 'Edit',    desc: 'Natural language edit',  placeholder: 'Change the mug color to red, make it look warmer…' },
  { id: 'add',     icon: '＋', label: 'Add',     desc: 'Add a new object',       placeholder: 'Place a red vase with flowers on the table' },
  { id: 'replace', icon: '⇄', label: 'Replace', desc: 'Swap an existing object', placeholder: 'Replace the red apple with a green pear' },
  { id: 'erase',   icon: '⌫', label: 'Erase',   desc: 'Remove a named object',  placeholder: '' },
]

export default function EditPage() {
  const [mode, setMode] = useState<Mode>('edit')
  const [imageUrl, setImageUrl] = useState('')
  const [instruction, setInstruction] = useState('')
  const [objectName, setObjectName] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    if (!imageUrl) return
    setLoading(true); setError(''); setResult('')
    try {
      let url = ''
      if (mode === 'edit')    url = await editImage(imageUrl, instruction)
      if (mode === 'add')     url = await addObject(imageUrl, instruction)
      if (mode === 'replace') url = await replaceObject(imageUrl, instruction)
      if (mode === 'erase')   url = await eraseObject(imageUrl, objectName)
      setResult(url)
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  const current = MODES.find(m => m.id === mode)!
  const canRun = imageUrl && (mode === 'erase' ? objectName : instruction)

  return (
    <div>
      <div className="card">
        <div className="form-group">
          <label className="form-label">Edit Mode</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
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

        {mode === 'erase' ? (
          <div className="form-group">
            <label className="form-label">Object to Remove</label>
            <input type="text" value={objectName} onChange={e => setObjectName(e.target.value)}
              placeholder="table, person, car, tree…" />
          </div>
        ) : (
          <div className="form-group">
            <label className="form-label">Instruction</label>
            <textarea value={instruction} onChange={e => setInstruction(e.target.value)}
              placeholder={current.placeholder} rows={2} />
          </div>
        )}

        <button className="btn btn-primary" onClick={run} disabled={loading || !canRun} style={{ minWidth: 140 }}>
          {loading
            ? <><div className="spinner" style={{ width: 14, height: 14 }} />Applying<span className="loading-dots" /></>
            : <>{current.icon} {current.label}</>
          }
        </button>
      </div>

      <ResultPanel loading={loading} error={error} resultUrl={result}
        originalUrl={imageUrl.startsWith('http') ? imageUrl : undefined} />
    </div>
  )
}
